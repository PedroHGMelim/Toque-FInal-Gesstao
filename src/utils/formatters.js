export function onlyDigits(value = '') {
  return String(value).replace(/\D/g, '');
}

export function formatCpfCnpj(value = '') {
  const digits = onlyDigits(value).slice(0, 14);

  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

export function isValidCpfCnpjLength(value = '') {
  const length = onlyDigits(value).length;
  return length === 11 || length === 14;
}

export function formatPhone(value = '') {
  const digits = onlyDigits(value).slice(0, 11);

  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  }

  return digits
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2');
}

export function isValidPhoneLength(value = '') {
  const length = onlyDigits(value).length;
  return length === 10 || length === 11;
}

export function formatCurrency(value = 0) {
  const numeric = Number(value) || 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numeric);
}

export function formatDate(isoDate) {
  if (!isoDate) return '-';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('pt-BR');
}

export function buildWhatsAppLink(phone = '', clientName = '') {
  const digits = onlyDigits(phone);
  if (!digits) return '#';
  const fullNumber = digits.startsWith('55') ? digits : `55${digits}`;
  const message = encodeURIComponent(
    `Olá ${clientName}, aqui é da Toque Final Gesso! Estamos entrando em contato sobre o seu orçamento.`
  );
  return `https://wa.me/${fullNumber}?text=${message}`;
}