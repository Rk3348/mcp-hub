export function getRealCropImage(cropName: string): string {
  const name = (cropName || '').toLowerCase();
  if (name.includes('cotton') || name.includes('kapas')) {
    return 'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('sugarcane') || name.includes('cane') || name.includes('ganna')) {
    return 'https://images.unsplash.com/photo-1775619427924-16ff07cf2f2e?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('tomato') || name.includes('tamatar')) {
    return 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80';
  }

  if (name.includes('onion') || name.includes('kanda') || name.includes('pyaz')) {
    return 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('grape') || name.includes('draksha') || name.includes('angur')) {
    return 'https://images.unsplash.com/photo-1596363505729-4190a9506133?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('wheat') || name.includes('gehu') || name.includes('lokwan')) {
    return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('rice') || name.includes('paddy') || name.includes('dhan') || name.includes('indrayani') || name.includes('basmati')) {
    return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('soybean') || name.includes('soya')) {
    return 'https://images.unsplash.com/photo-1584727638755-6678fd5044b3?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('garlic') || name.includes('lasun')) {
    return 'https://images.unsplash.com/photo-1540148426945-6cf22cd9348f?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('chili') || name.includes('mirchi') || name.includes('pepper')) {
    return 'https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('maize') || name.includes('corn') || name.includes('makka')) {
    return 'https://images.unsplash.com/photo-1551754655-cd97e68d20be?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('potato') || name.includes('batata') || name.includes('aloo')) {
    return 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('banana') || name.includes('keli')) {
    return 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('turmeric') || name.includes('haldi')) {
    return 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('pomegranate') || name.includes('anar')) {
    return 'https://images.unsplash.com/photo-1541345023926-55d6fb6fae6d?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('apple') || name.includes('sev')) {
    return 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('mango') || name.includes('aam')) {
    return 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('groundnut') || name.includes('peanut')) {
    return 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('mustard') || name.includes('sarson')) {
    return 'https://images.unsplash.com/photo-1527842891469-42231b183616?w=800&auto=format&fit=crop&q=80';
  }
  if (name.includes('tur') || name.includes('moong') || name.includes('chana') || name.includes('dal') || name.includes('pulse')) {
    return 'https://images.unsplash.com/photo-1585998036139-482d96c340ee?w=800&auto=format&fit=crop&q=80';
  }
  return 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop&q=80';
}

export function getCropListingImage(cropName: string, images?: string[]): string {
  const name = (cropName || '').toLowerCase();
  const image = images?.find((candidate) => typeof candidate === 'string' && candidate.trim().length > 0);
  if (!image) return getRealCropImage(cropName);

  const hasLegacyMismatch =
    ((name.includes('sugarcane') || name.includes('cane') || name.includes('ganna')) &&
      image.includes('photo-1542314831-068cd1dbfeeb')) ||
    ((name.includes('onion') || name.includes('kanda') || name.includes('pyaz')) &&
      image.includes('photo-1592924357228-91a4daadcfea')) ||
    ((name.includes('pomegranate') || name.includes('anar') || name.includes('garlic') || name.includes('lasun')) &&
      image.includes('photo-1615485290382-441e4d049cb5'));

  return hasLegacyMismatch ? getRealCropImage(cropName) : image;
}
