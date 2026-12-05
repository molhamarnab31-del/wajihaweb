export const DEFAULT_WA_NUMBER = "+971563879308";
export const DEFAULT_WA_MESSAGE = "مرحبًا، أريد الاستفسار عن تصميم موقع إلكتروني لمشروعي.";

export function waLink(number: string, message: string = DEFAULT_WA_MESSAGE): string {
  const digits = (number || DEFAULT_WA_NUMBER).replace(/\D/g, "") || "971563879308";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function projectWaMessage(projectTitle: string): string {
  return `مرحبًا، أعجبني مشروع «${projectTitle}» وأريد تصميم موقع مشابه له.`;
}

export function serviceWaMessage(serviceTitle: string): string {
  return `مرحبًا، أريد الاستفسار عن خدمة «${serviceTitle}».`;
}
