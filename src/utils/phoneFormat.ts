/**
 * Очищает номер телефона, удаляя все нецифровые символы.
 */
export const cleanPhone = (phone: string): string => {
  return phone.replace(/\D/g, "");
};

/**
 * Базовая проверка номера телефона.
 * Telegram обычно требует от 7 до 15 цифр (международный стандарт).
 */
export const isValidPhone = (phone: string): boolean => {
  const cleaned = cleanPhone(phone);
  return cleaned.length >= 7 && cleaned.length <= 15;
};

/**
 * Отображает номер телефона в удобном для пользователя формате.
 */
export const formatPhoneForDisplay = (phone: string): string => {
  const cleaned = cleanPhone(phone);
  if (!cleaned) return phone;
  return `+${cleaned}`;
};
