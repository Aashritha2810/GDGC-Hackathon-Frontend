import axios from 'axios';

export default async function downloadPdf(id) {
  try {
    const token = localStorage.getItem('token');
    const res = await axios.get(
      `http://localhost:5000/api/prescriptions/${id}/pdf`,
      {
        responseType: 'blob',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `prescription-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Download failed:', err);
    throw err;
  }
}
