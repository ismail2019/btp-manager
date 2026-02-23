export function formatCurrency(amount: number): string {
  if (amount >= 1000000000) {
    return (amount / 1000000000).toFixed(2) + ' Mrd DH';
  }
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(2) + ' M DH';
  }
  if (amount >= 1000) {
    return new Intl.NumberFormat('fr-MA').format(amount) + ' DH';
  }
  return amount.toFixed(2) + ' DH';
}

export function formatCurrencyFull(amount: number): string {
  return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(amount) + ' DH';
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(num);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-MA', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-MA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calculatePercentage(current: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((current / total) * 100);
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'paye': return 'bg-green-100 text-green-700';
    case 'valide': return 'bg-blue-100 text-blue-700';
    case 'brouillon': return 'bg-amber-100 text-amber-700';
    case 'en_cours': return 'bg-blue-100 text-blue-700';
    case 'termine': return 'bg-green-100 text-green-700';
    case 'suspendu': return 'bg-red-100 text-red-700';
    case 'rejete': return 'bg-red-100 text-red-700';
    default: return 'bg-gray-100 text-gray-700';
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case 'paye': return 'Payé';
    case 'valide': return 'Validé';
    case 'brouillon': return 'Brouillon';
    case 'en_cours': return 'En cours';
    case 'termine': return 'Terminé';
    case 'suspendu': return 'Suspendu';
    case 'provisoire': return 'Provisoire';
    case 'definitif': return 'Définitif';
    case 'rejete': return 'Rejeté';
    default: return status;
  }
}

export function numberToWordsFr(n: number): string {
  if (n === 0) return 'zéro';
  const units = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
    'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt'];

  function convertHundreds(num: number): string {
    if (num === 0) return '';
    if (num < 20) return units[num];
    if (num < 100) {
      const t = Math.floor(num / 10);
      const u = num % 10;
      if (t === 7 || t === 9) {
        return tens[t] + '-' + units[10 + u];
      }
      return tens[t] + (u ? '-' + units[u] : (t === 8 ? 's' : ''));
    }
    const h = Math.floor(num / 100);
    const rest = num % 100;
    const prefix = h === 1 ? 'cent' : units[h] + ' cent';
    if (rest === 0) return h > 1 ? prefix + 's' : prefix;
    return prefix + ' ' + convertHundreds(rest);
  }

  const billions = Math.floor(n / 1000000000);
  const millions = Math.floor((n % 1000000000) / 1000000);
  const thousands = Math.floor((n % 1000000) / 1000);
  const remainder = Math.floor(n % 1000);

  let result = '';
  if (billions) result += convertHundreds(billions) + ' milliard' + (billions > 1 ? 's' : '') + ' ';
  if (millions) result += convertHundreds(millions) + ' million' + (millions > 1 ? 's' : '') + ' ';
  if (thousands) result += (thousands === 1 ? 'mille' : convertHundreds(thousands) + ' mille') + ' ';
  if (remainder) result += convertHundreds(remainder);

  return result.trim() + ' dirhams';
}
