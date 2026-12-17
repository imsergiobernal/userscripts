const LaboraToasts = (() => {
  'use strict';

  function setupToasts(root, labels, onUndo) {
    const toastStack = document.createElement('div');
    toastStack.className = 'toast-stack';
    root.append(toastStack);
    const dismissalToasts = new Map();
    function removeDismissalToast(id) {
      const entry = dismissalToasts.get(id);
      if (entry) {
        clearTimeout(entry.timer);
        entry.toast.remove();
      }
      dismissalToasts.delete(id);
    }
    function showDismissalToast(id) {
      removeDismissalToast(id);
      const toast = document.createElement('div');
      toast.className = 'toast';
      const message = document.createElement('span');
      message.setAttribute('role', 'status');
      message.textContent = labels.toast;
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.textContent = 'Deshacer';
      undo.setAttribute('aria-label', 'Deshacer descarte ' + labels.ofItem);
      toast.append(message, undo);
      toastStack.append(toast);
      const entry = { toast, timer: null };
      dismissalToasts.set(id, entry);
      const pauseRemoval = () => clearTimeout(entry.timer);
      const scheduleRemoval = () => {
        pauseRemoval();
        entry.timer = setTimeout(() => removeDismissalToast(id), 10000);
      };
      toast.addEventListener('mouseenter', pauseRemoval);
      toast.addEventListener('mouseleave', () => {
        if (!toast.contains(document.activeElement)) scheduleRemoval();
      });
      toast.addEventListener('focusin', pauseRemoval);
      toast.addEventListener('focusout', () => {
        if (!toast.matches(':hover')) scheduleRemoval();
      });
      undo.addEventListener('click', () => onUndo(id));
      scheduleRemoval();
    }
    return { showDismissalToast, removeDismissalToast };
  }

  return { setupToasts };
})();
