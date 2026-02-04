// Figma 中文翻译模块
// 基于 FigmaCN (https://github.com/Figma-Cool/figmaCN) 的翻译数据
// 由 figma.cool, Yancy Min, Coiven, YorKun, Pluwen, Neko, 诺墨 and ts8zs 维护

import { translations } from './chineseTranslationData';

// 翻译数据 Map，用于快速查找
const translationMap = new Map<string, string>();
for (const [key, value] of translations) {
  if (key && !translationMap.has(key)) {
    translationMap.set(key, value);
  }
}

let translationObserver: MutationObserver | null = null;
let isTranslationEnabled = false;
let translateTimeout: number | null = null;
let isTranslating = false;

/**
 * 初始化中文翻译
 * 使用 MutationObserver 监听 DOM 变化并自动翻译
 * @param enabled 是否启用翻译（从设置读取）
 */
export function initChineseTranslation(enabled: boolean = true): void {
  if (typeof window === 'undefined' || !document.body) {
    return;
  }

  // 检查 localStorage 中的设置（优先）
  const localSetting = localStorage.getItem('figma-cn-enabled');
  if (localSetting !== null) {
    isTranslationEnabled = localSetting === 'true';
  } else {
    isTranslationEnabled = enabled;
    // 同步到 localStorage
    localStorage.setItem('figma-cn-enabled', isTranslationEnabled ? 'true' : 'false');
  }

  if (!isTranslationEnabled) {
    console.log('[FigmaCN] Chinese translation is disabled');
    return;
  }

  const MutationObserver = window.MutationObserver || (window as any).WebKitMutationObserver;
  if (!MutationObserver) {
    console.warn('[FigmaCN] MutationObserver not supported');
    return;
  }

  const config: MutationObserverInit = {
    childList: true,
    subtree: true,
    attributeFilter: ['data-label', 'placeholder']
  };

  translationObserver = new MutationObserver((mutations: MutationRecord[]) => {
    if (!isTranslationEnabled || isTranslating) {
      return;
    }

    // 检查是否有需要翻译的 mutation
    const hasRelevantMutations = mutations.some(mutation => {
      return mutation.type === 'childList' ||
             (mutation.type === 'attributes' &&
              (mutation.attributeName === 'data-label' || mutation.attributeName === 'placeholder'));
    });

    if (!hasRelevantMutations) {
      return;
    }

    // 使用防抖机制
    if (translateTimeout !== null) {
      clearTimeout(translateTimeout);
    }

    translateTimeout = window.setTimeout(() => {
      if (isTranslationEnabled && !isTranslating) {
        translatePage();
      }
    }, 500);
  });

  // 初始翻译（延迟执行，等待页面加载）
  setTimeout(() => {
    if (isTranslationEnabled && !isTranslating) {
      translatePage();
    }
  }, 1500);

  // 监听 DOM 变化
  translationObserver.observe(document.body, config);

  console.log('[FigmaCN] Chinese translation initialized');
}

/**
 * 执行页面翻译
 */
function translatePage(): void {
  if (!isTranslationEnabled || isTranslating) return;

  isTranslating = true;

  try {
    // 限制遍历深度，避免在复杂页面中性能问题
    const MAX_DEPTH = 20;
    const MAX_NODES = 5000;
    let nodeCount = 0;

    const treeWalker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_ALL,
      {
        acceptNode: (node: Node): number => {
          // 节点数量限制
          if (nodeCount > MAX_NODES) {
            return NodeFilter.FILTER_REJECT;
          }

          // 跳过特定容器
          if (node instanceof Element && node.classList) {
            const classValue = node.classList.value || '';
            // 跳过 local variable 设置面板
            if (classValue.includes('variable_name--root')) {
              return NodeFilter.FILTER_REJECT;
            }
            // 跳过社区页面中的动态加载内容区域
            if (classValue.includes('community') ||
                classValue.includes('infinite_scroll') ||
                classValue.includes('lazy_load')) {
              return NodeFilter.FILTER_SKIP;
            }
          }

          // 接受文本节点（跳过空文本和只有空白的文本）
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent || '';
            if (text.trim().length === 0) {
              return NodeFilter.FILTER_REJECT;
            }
            nodeCount++;
            return NodeFilter.FILTER_ACCEPT;
          }

          // 检查属性
          if (node instanceof Element) {
            if (node.hasAttribute('data-label') || node.hasAttribute('placeholder')) {
              nodeCount++;
              return NodeFilter.FILTER_ACCEPT;
            }
          }

          return NodeFilter.FILTER_SKIP;
        }
      },
      );

    const translatedElements: Array<{
      element: Text | Element;
      type: 'text' | 'data-label' | 'placeholder';
      original: string;
      translated: string;
    }> = [];

    // 收集需要翻译的内容
    let currentNode = treeWalker.nextNode();
    while (currentNode && nodeCount <= MAX_NODES) {
      if (currentNode.nodeType === Node.TEXT_NODE) {
        const text = currentNode.textContent || '';
        if (translationMap.has(text)) {
          translatedElements.push({
            element: currentNode as Text,
            type: 'text',
            original: text,
            translated: translationMap.get(text)!
          });
        }
      } else if (currentNode instanceof Element) {
        // 翻译 data-label 属性
        const dataLabel = currentNode.getAttribute('data-label');
        if (dataLabel && translationMap.has(dataLabel)) {
          translatedElements.push({
            element: currentNode,
            type: 'data-label',
            original: dataLabel,
            translated: translationMap.get(dataLabel)!
          });
        }

        // 翻译 placeholder 属性
        const placeholder = currentNode.getAttribute('placeholder');
        if (placeholder) {
          const trimmed = placeholder.trim();
          if (translationMap.has(trimmed)) {
            translatedElements.push({
              element: currentNode,
              type: 'placeholder',
              original: trimmed,
              translated: translationMap.get(trimmed)!
            });
          }
        }
      }
      currentNode = treeWalker.nextNode();
    }

    // 批量应用翻译，避免频繁 DOM 操作
    if (translatedElements.length > 0) {
      requestAnimationFrame(() => {
        translatedElements.forEach(item => {
          if (item.type === 'text') {
            (item.element as Text).textContent = item.translated;
          } else if (item.type === 'data-label') {
            (item.element as Element).setAttribute('data-label', item.translated);
          } else if (item.type === 'placeholder') {
            (item.element as Element).setAttribute('placeholder', item.translated);
          }
        });
      });
    }
  } finally {
    // 延迟重置标记，避免循环触发
    setTimeout(() => {
      isTranslating = false;
    }, 200);
  }
}

/**
 * 检查翻译是否启用
 */
export function isChineseTranslationEnabled(): boolean {
  return isTranslationEnabled;
}

/**
 * 设置翻译启用状态
 */
export function setChineseTranslationEnabled(enabled: boolean): void {
  isTranslationEnabled = enabled;
  localStorage.setItem('figma-cn-enabled', enabled ? 'true' : 'false');
  
  if (enabled) {
    translatePage();
    console.log('[FigmaCN] Chinese translation enabled');
  } else {
    console.log('[FigmaCN] Chinese translation disabled');
  }
}

/**
 * 停止翻译观察器
 */
export function stopChineseTranslation(): void {
  if (translateTimeout !== null) {
    clearTimeout(translateTimeout);
    translateTimeout = null;
  }
  if (translationObserver) {
    translationObserver.disconnect();
    translationObserver = null;
  }
  isTranslating = false;
}

export default initChineseTranslation;
