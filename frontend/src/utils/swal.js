// frontend/src/utils/swal.js
// Theme-aware SweetAlert2 helpers matching Neziz Bill's light & dark design system.
import Swal from 'sweetalert2';

function themeColors() {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark';

  return {
    background: isDark ? '#0f1117' : '#ffffff',
    color: isDark ? '#fafafa' : '#09090b',
    confirmButtonColor: '#e11d48',
    cancelButtonColor: isDark ? '#27272a' : '#71717a',
  };
}

export async function confirmDialog({
  title = 'Are you sure?',
  text = '',
  confirmText = 'Yes, confirm',
  cancelText = 'Cancel',
  icon = 'warning',
  danger = true,
} = {}) {
  const colors = themeColors();
  const res = await Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    background: colors.background,
    color: colors.color,
    confirmButtonColor: danger ? '#ef4444' : colors.confirmButtonColor,
    cancelButtonColor: colors.cancelButtonColor,
  });
  return !!res.isConfirmed;
}

export function alertSuccess(title, text = '') {
  const colors = themeColors();
  return Swal.fire({
    icon: 'success',
    title,
    text,
    background: colors.background,
    color: colors.color,
    confirmButtonColor: colors.confirmButtonColor,
  });
}

export function alertError(title, text = '') {
  const colors = themeColors();
  return Swal.fire({
    icon: 'error',
    title,
    text,
    background: colors.background,
    color: colors.color,
    confirmButtonColor: colors.confirmButtonColor,
  });
}

export function showSwalToast(title, icon = 'success') {
  const colors = themeColors();
  return Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: colors.background,
    color: colors.color,
  });
}
