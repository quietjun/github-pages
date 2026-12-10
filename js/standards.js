/**
 * 📘 github-pages Master Standard Script (standards.js)
 * ----------------------------------------------------
 * 1. Highlight.js 자동 구동
 * 2. 원클릭 코드 복사 유틸리티 (FontAwesome 아이콘 피드백 지원)
 * 3. Iframe 반응형 높이 실시간 자동 동기화 (frameHeight / height 듀얼 호환)
 * 4. 인터랙티브 다이어그램 엔진 (.diagram-shell 줌/팬/확대 + Mermaid 테마 자동 통합)
 */

(function () {
    'use strict';

    const MERMAID_CDN_URL = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js';

    // 1. Highlight.js 자동 초기화
    function initHighlight() {
        if (typeof hljs !== 'undefined') {
            hljs.highlightAll();
        }
    }

    // 2. 글로벌 원클릭 코드 복사 유틸리티
    window.copyCode = function (btn, targetId) {
        let text = '';

        if (targetId) {
            const codeEl = document.getElementById(targetId);
            if (codeEl) {
                text = codeEl.innerText || codeEl.textContent;
            }
        }

        if (!text) {
            const parent = btn.closest('.card-parent, .code-block, .p-3, pre') || btn.parentElement;
            if (parent) {
                const pre = parent.querySelector('pre') || parent.querySelector('code');
                if (pre) {
                    text = pre.innerText || pre.textContent;
                }
            }
        }

        if (!text) return;

        navigator.clipboard.writeText(text).then(() => {
            const originalHtml = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-check text-success me-1"></i>복사됨!';
            btn.classList.add('border-success', 'text-success');

            setTimeout(() => {
                btn.innerHTML = originalHtml;
                btn.classList.remove('border-success', 'text-success');
            }, 2000);
        }).catch((err) => {
            console.error('클립보드 복사 실패:', err);
        });
    };

    // 3. Iframe 실시간 반응형 높이 동기화
    window.sendHeight = function () {
        const height = Math.max(
            document.documentElement.scrollHeight,
            document.body.scrollHeight,
            document.documentElement.offsetHeight,
            document.body.offsetHeight
        );
        window.parent.postMessage({ frameHeight: height, height: height }, '*');
    };

    // 4. 인터랙티브 다이어그램 엔진 (.diagram-shell + Mermaid 통합)
    function loadScriptOnce(src) {
        return new Promise((resolve, reject) => {
            const existing = document.querySelector(`script[src="${src}"]`);
            if (existing) {
                if (typeof window.mermaid !== 'undefined') {
                    resolve();
                } else {
                    existing.addEventListener('load', () => resolve(), { once: true });
                    existing.addEventListener('error', reject, { once: true });
                }
                return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = (err) => reject(err);
            document.head.appendChild(script);
        });
    }

    function openSvgInNewTab(svgEl, titleText) {
        if (!svgEl) return;

        const clone = svgEl.cloneNode(true);
        if (!clone.getAttribute('xmlns')) {
            clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        }
        const rect = svgEl.getBoundingClientRect();
        if (!clone.getAttribute('viewBox') && rect.width > 0 && rect.height > 0) {
            clone.setAttribute('viewBox', `0 0 ${Math.ceil(rect.width)} ${Math.ceil(rect.height)}`);
        }

        const safeTitle = (titleText || document.title || 'Diagram Viewer')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        const svgMarkup = new XMLSerializer().serializeToString(clone);

        const viewerHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${safeTitle}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, sans-serif;
    background-color: #f8fafc;
    background-image: radial-gradient(#cbd5e1 1px, transparent 1px);
    background-size: 20px 20px;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    color: #1e293b;
  }
  header {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 18px; background: #ffffff; border-bottom: 1px solid #e2e8f0;
  }
  .title { font-size: 15px; font-weight: 700; }
  .controls { display: flex; align-items: center; gap: 6px; }
  button {
    min-width: 34px; height: 32px; padding: 0 10px; border: 1px solid #cbd5e1;
    border-radius: 6px; background: #fff; color: #1e293b; font-weight: 600;
    cursor: pointer; font-size: 14px;
  }
  button:hover { background: #eff6ff; border-color: #0d6efd; color: #0d6efd; }
  #stage {
    flex: 1; display: flex; align-items: center; justify-content: center;
    overflow: hidden; cursor: grab; user-select: none; touch-action: none;
  }
  #stage.drag { cursor: grabbing; }
  #canvas { transform-origin: center center; transition: transform 0.1s ease-out; }
  #stage.drag #canvas { transition: none; }
</style>
</head>
<body>
  <header>
    <div class="title">${safeTitle}</div>
    <div class="controls">
      <button id="z-out" title="축소">−</button>
      <button id="z-reset" title="초기화">100%</button>
      <button id="z-in" title="확대">+</button>
    </div>
  </header>
  <main id="stage"><div id="canvas">${svgMarkup}</div></main>
  <script>
    const stage = document.getElementById('stage');
    const canvas = document.getElementById('canvas');
    const lbl = document.getElementById('z-reset');
    let scale = 1, tx = 0, ty = 0, dragging = false, sx = 0, sy = 0;
    function render() {
      canvas.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
      lbl.textContent = Math.round(scale * 100) + '%';
    }
    document.getElementById('z-in').onclick = () => { scale = Math.min(4, +(scale + 0.2).toFixed(2)); render(); };
    document.getElementById('z-out').onclick = () => { scale = Math.max(0.3, +(scale - 0.2).toFixed(2)); render(); };
    lbl.onclick = () => { scale = 1; tx = 0; ty = 0; render(); };
    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      scale = Math.min(4, Math.max(0.3, +(scale + (e.deltaY < 0 ? 0.15 : -0.15)).toFixed(2)));
      render();
    }, { passive: false });
    stage.addEventListener('mousedown', (e) => { dragging = true; sx = e.clientX - tx; sy = e.clientY - ty; stage.classList.add('drag'); });
    window.addEventListener('mousemove', (e) => { if (!dragging) return; tx = e.clientX - sx; ty = e.clientY - sy; render(); });
    window.addEventListener('mouseup', () => { dragging = false; stage.classList.remove('drag'); });
    stage.addEventListener('dblclick', () => { scale = 1; tx = 0; ty = 0; render(); });
  <\/script>
</body>
</html>`;

        const blob = new Blob([viewerHtml], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank', 'noopener');
        setTimeout(() => URL.revokeObjectURL(url), 60000);
    }

    function scaffoldDiagramShell(shell) {
        if (shell.dataset.diagramReady === 'true') return null;
        shell.dataset.diagramReady = 'true';

        // 높이 커스텀 속성 지원 (예: data-height="460")
        const customHeight = shell.getAttribute('data-height');
        if (customHeight) {
            const heightVal = /^\d+$/.test(customHeight.trim()) ? `${customHeight.trim()}px` : customHeight.trim();
            shell.style.setProperty('--diagram-height', heightVal);
        }

        // 기존 구조 존중 또는 자동 래핑
        let viewport = shell.querySelector('.diagram-viewport');
        let canvas = shell.querySelector('.diagram-canvas');

        if (!viewport) {
            viewport = document.createElement('div');
            viewport.className = 'diagram-viewport';
            canvas = document.createElement('div');
            canvas.className = 'diagram-canvas';

            const existingNodes = Array.from(shell.childNodes).filter((node) => {
                return !(node.nodeType === 1 && node.classList.contains('diagram-toolbar'));
            });
            existingNodes.forEach((node) => canvas.appendChild(node));
            viewport.appendChild(canvas);
            shell.appendChild(viewport);
        } else if (!canvas) {
            canvas = document.createElement('div');
            canvas.className = 'diagram-canvas';
            while (viewport.firstChild) {
                canvas.appendChild(viewport.firstChild);
            }
            viewport.appendChild(canvas);
        }

        // 툴바 자동 생성
        let toolbar = shell.querySelector('.diagram-toolbar');
        if (!toolbar) {
            toolbar = document.createElement('div');
            toolbar.className = 'diagram-toolbar';
            toolbar.innerHTML = `
                <span class="diagram-hint"><i class="fa-solid fa-up-down-left-right me-1"></i>드래그 이동 · Ctrl+휠 확대 · 더블클릭 초기화</span>
                <div class="diagram-controls" role="group" aria-label="다이어그램 확대 및 제어">
                    <button type="button" class="diagram-btn" data-action="zoom-out" title="축소" aria-label="축소">−</button>
                    <button type="button" class="diagram-btn diagram-zoom-label" data-action="reset" title="초기 비율로 되돌리기" aria-label="초기화">100%</button>
                    <button type="button" class="diagram-btn" data-action="zoom-in" title="확대" aria-label="확대">+</button>
                    <button type="button" class="diagram-btn" data-action="expand" title="새 탭에서 크게 보기" aria-label="새 탭에서 크게 보기"><i class="fa-solid fa-up-right-from-square"></i></button>
                </div>
            `;
            shell.insertBefore(toolbar, viewport);
        }

        const state = {
            initialScale: 1,
            scale: 1,
            tx: 0,
            ty: 0,
            dragging: false,
            startX: 0,
            startY: 0
        };

        const zoomLabel = toolbar.querySelector('[data-action="reset"]');
        const MIN_SCALE = 0.4;
        const MAX_SCALE = 3.0;

        function applyTransform() {
            canvas.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`;
            if (zoomLabel) {
                zoomLabel.textContent = `${Math.round(state.scale * 100)}%`;
            }
        }

        function computeFitScale() {
            const explicitZoom = shell.getAttribute('data-initial-zoom');
            if (explicitZoom && explicitZoom !== 'auto') {
                const parsed = parseFloat(explicitZoom);
                if (!isNaN(parsed) && parsed > 0) {
                    state.initialScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, parsed));
                    state.scale = state.initialScale;
                    state.tx = 0;
                    state.ty = 0;
                    applyTransform();
                    return;
                }
            }

            const svg = canvas.querySelector('svg');
            if (!svg) {
                applyTransform();
                return;
            }

            // 임시로 scale 1 상태에서 실측 크기 계산
            const prevTransform = canvas.style.transform;
            canvas.style.transform = 'translate(0px, 0px) scale(1)';
            const svgRect = svg.getBoundingClientRect();
            const vpRect = viewport.getBoundingClientRect();
            canvas.style.transform = prevTransform;

            const availW = Math.max(120, vpRect.width - 40);
            const availH = Math.max(120, vpRect.height - 40);

            if (svgRect.width > 0 && svgRect.height > 0) {
                const fit = Math.min(availW / svgRect.width, availH / svgRect.height, 1.0);
                state.initialScale = Math.max(0.5, +fit.toFixed(2));
            } else {
                state.initialScale = 1.0;
            }

            state.scale = state.initialScale;
            state.tx = 0;
            state.ty = 0;
            applyTransform();
        }

        // 버튼 이벤트 바인딩
        toolbar.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-action]');
            if (!btn) return;
            const action = btn.getAttribute('data-action');
            if (action === 'zoom-in') {
                state.scale = Math.min(MAX_SCALE, +(state.scale + 0.2).toFixed(2));
                applyTransform();
            } else if (action === 'zoom-out') {
                state.scale = Math.max(MIN_SCALE, +(state.scale - 0.2).toFixed(2));
                applyTransform();
            } else if (action === 'reset') {
                state.scale = state.initialScale;
                state.tx = 0;
                state.ty = 0;
                applyTransform();
            } else if (action === 'expand') {
                const svg = canvas.querySelector('svg');
                const heading = shell.closest('.card-parent, section')?.querySelector('h5, h2');
                openSvgInNewTab(svg, heading ? heading.textContent.trim() : document.title);
            }
        });

        // Ctrl/Cmd + 휠 확대/축소 (일반 스크롤 방해 금지)
        viewport.addEventListener('wheel', (e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.15 : -0.15;
            state.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, +(state.scale + delta).toFixed(2)));
            applyTransform();
        }, { passive: false });

        // 마우스 드래그 패닝
        viewport.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            state.dragging = true;
            state.startX = e.clientX - state.tx;
            state.startY = e.clientY - state.ty;
            viewport.classList.add('is-dragging');
        });

        window.addEventListener('mousemove', (e) => {
            if (!state.dragging) return;
            state.tx = e.clientX - state.startX;
            state.ty = e.clientY - state.startY;
            applyTransform();
        });

        window.addEventListener('mouseup', () => {
            if (!state.dragging) return;
            state.dragging = false;
            viewport.classList.remove('is-dragging');
        });

        // 터치 드래그 패닝 (모바일/태블릿)
        viewport.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            const t = e.touches[0];
            state.dragging = true;
            state.startX = t.clientX - state.tx;
            state.startY = t.clientY - state.ty;
            viewport.classList.add('is-dragging');
        }, { passive: true });

        viewport.addEventListener('touchmove', (e) => {
            if (!state.dragging || e.touches.length !== 1) return;
            const t = e.touches[0];
            state.tx = t.clientX - state.startX;
            state.ty = t.clientY - state.startY;
            applyTransform();
        }, { passive: true });

        viewport.addEventListener('touchend', () => {
            state.dragging = false;
            viewport.classList.remove('is-dragging');
        });

        // 더블클릭 초기화
        viewport.addEventListener('dblclick', () => {
            state.scale = state.initialScale;
            state.tx = 0;
            state.ty = 0;
            applyTransform();
        });

        return { fit: computeFitScale };
    }

    function initDiagrams() {
        // 단독 .mermaid 블록이 있으면 자동으로 .diagram-shell로 감싸 줌/팬 보장
        const bareMermaids = Array.from(document.querySelectorAll('.mermaid')).filter(
            (el) => !el.closest('.diagram-shell')
        );
        bareMermaids.forEach((el) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'diagram-shell';
            el.parentNode.insertBefore(wrapper, el);
            wrapper.appendChild(el);
        });

        const shells = Array.from(document.querySelectorAll('.diagram-shell'));
        if (shells.length === 0) return;

        const controllers = shells
            .map((shell) => scaffoldDiagramShell(shell))
            .filter(Boolean);

        const mermaidNodes = Array.from(document.querySelectorAll('.diagram-shell .mermaid'));
        if (mermaidNodes.length === 0) {
            controllers.forEach((ctrl) => ctrl.fit());
            window.sendHeight();
            return;
        }

        const renderMermaid = () => {
            if (typeof window.mermaid === 'undefined') return;
            window.mermaid.initialize({
                startOnLoad: false,
                theme: 'base',
                securityLevel: 'loose',
                flowchart: { useMaxWidth: false, htmlLabels: true, curve: 'basis' },
                sequence: { useMaxWidth: false },
                themeVariables: {
                    fontFamily: "'Pretendard', -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
                    fontSize: '15px',
                    primaryColor: '#eff6ff',
                    primaryTextColor: '#1e293b',
                    primaryBorderColor: '#0d6efd',
                    secondaryColor: '#f0fdf4',
                    secondaryTextColor: '#14532d',
                    secondaryBorderColor: '#16a34a',
                    tertiaryColor: '#fffbeb',
                    tertiaryTextColor: '#78350f',
                    tertiaryBorderColor: '#f59e0b',
                    lineColor: '#64748b',
                    textColor: '#1e293b',
                    mainBkg: '#eff6ff',
                    nodeBorder: '#0d6efd',
                    clusterBkg: '#f8fafc',
                    clusterBorder: '#cbd5e1',
                    edgeLabelBackground: '#ffffff'
                }
            });

            Promise.resolve(window.mermaid.run({ nodes: mermaidNodes }))
                .then(() => {
                    controllers.forEach((ctrl) => ctrl.fit());
                    window.sendHeight();
                })
                .catch((err) => {
                    console.error('Mermaid 렌더링 실패:', err);
                });
        };

        if (typeof window.mermaid !== 'undefined') {
            renderMermaid();
        } else {
            loadScriptOnce(MERMAID_CDN_URL)
                .then(renderMermaid)
                .catch((err) => console.error('Mermaid 스크립트 로드 실패:', err));
        }
    }

    // DOM 준비 시 자동 초기화 바인딩
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }

    function initAll() {
        initHighlight();
        initDiagrams();
        window.sendHeight();

        window.addEventListener('load', window.sendHeight);
        window.addEventListener('resize', window.sendHeight);

        // DOM 변경 감지 (동적 패널 전환 등)
        if (typeof MutationObserver !== 'undefined') {
            const observer = new MutationObserver(() => {
                window.sendHeight();
            });
            observer.observe(document.body, { childList: true, subtree: true, attributes: true });
        }
    }
})();
