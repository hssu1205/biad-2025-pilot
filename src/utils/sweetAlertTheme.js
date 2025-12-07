/**
 * SweetAlert2 자연친화적인 테마 설정
 */

export const swalTheme = {
  confirmButtonColor: '#2d8659',
  cancelButtonColor: '#6b7280',
  confirmButtonText: '확인',
  cancelButtonText: '취소',
  buttonsStyling: true,
  customClass: {
    confirmButton: 'swal2-confirm-nature',
    cancelButton: 'swal2-cancel-nature',
  },
}

// CSS 스타일 추가 (index.css에 포함되도록)
export const swalCustomStyles = `
  .swal2-confirm-nature {
    background: linear-gradient(135deg, #2d8659 0%, #4ade80 100%) !important;
    border-radius: 12px !important;
    padding: 12px 24px !important;
    font-weight: 600 !important;
    box-shadow: 0 4px 6px rgba(45, 134, 89, 0.2) !important;
    transition: all 0.3s ease !important;
  }
  
  .swal2-confirm-nature:hover {
    transform: translateY(-2px) !important;
    box-shadow: 0 6px 12px rgba(45, 134, 89, 0.3) !important;
  }
  
  .swal2-cancel-nature {
    border-radius: 12px !important;
    padding: 12px 24px !important;
    font-weight: 600 !important;
  }
  
  .swal2-popup {
    border-radius: 20px !important;
    border: 2px solid rgba(45, 134, 89, 0.1) !important;
  }
  
  .swal2-title {
    color: #2d8659 !important;
    font-weight: 600 !important;
  }
`

