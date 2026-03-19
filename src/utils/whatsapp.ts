import { Linking } from 'react-native';

export const WHATSAPP_CONFIG = {
  phone: '211924380378',
  defaultMessage: 'Hello ClarityDesk, I would like to inquire about...',
} as const;

export const buildWhatsAppUrl = (
  message: string = WHATSAPP_CONFIG.defaultMessage,
  phone: string = WHATSAPP_CONFIG.phone,
): string => {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

export const openWhatsAppChat = async (options?: {
  message?: string;
  phone?: string;
}): Promise<void> => {
  const url = buildWhatsAppUrl(options?.message, options?.phone);
  await Linking.openURL(url);
};
