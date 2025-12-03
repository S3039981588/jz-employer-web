/**
 * 文件下载工具函数
 * @param {Blob} blob - 文件blob对象
 * @param {string} filename - 文件名
 */
export function downloadFile(blob, filename) {
  // 创建下载链接
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  
  // 添加到DOM并触发下载
  document.body.appendChild(link);
  link.click();
  
  // 清理
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * 从响应头中获取文件名
 * @param {Response} response - 响应对象
 * @returns {string} 文件名
 */
export function getFilenameFromResponse(response) {
  const contentDisposition = response.headers.get('content-disposition');
  if (contentDisposition) {
    const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    if (filenameMatch && filenameMatch[1]) {
      return filenameMatch[1].replace(/['"]/g, '');
    }
  }
  return 'download';
}

/**
 * 处理导出响应
 * @param {Response} response - 响应对象
 * @param {string} defaultFilename - 默认文件名
 */
export function handleExportResponse(response, defaultFilename = 'export.xlsx') {
  if (response.ok) {
    return response.blob().then(blob => {
      const filename = getFilenameFromResponse(response) || defaultFilename;
      downloadFile(blob, filename);
      return { success: true, filename };
    });
  } else {
    throw new Error(`导出失败: ${response.status} ${response.statusText}`);
  }
}
