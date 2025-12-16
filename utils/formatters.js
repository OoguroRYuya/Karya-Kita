export const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(number);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateShort = (date) => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const getStatusColor = (status) => {
  const colors = {
    pending: 'yellow',
    accepted: 'green',
    rejected: 'red',
    open: 'green',
    'in-progress': 'blue',
    completed: 'gray',
    closed: 'red',
  };
  return colors[status] || 'gray';
};

export const getStatusText = (status) => {
  const texts = {
    pending: 'Pending',
    accepted: 'Diterima',
    rejected: 'Ditolak',
    open: 'Terbuka',
    'in-progress': 'Sedang Berlangsung',
    completed: 'Selesai',
    closed: 'Ditutup',
  };
  return texts[status] || status;
};

export const getCategoryText = (category) => {
  return category === 'digital' ? 'Jasa Digital' : 'Jasa Non-Digital';
};

export const getCategoryColor = (category) => {
  return category === 'digital' ? 'blue' : 'green';
};