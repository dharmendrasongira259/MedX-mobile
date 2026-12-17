const SITE_ORIGIN = 'https://app.medx-global.com';
const API_ORIGIN = `${SITE_ORIGIN}/staging`;

export const API_CONFIG = {
  siteOrigin: SITE_ORIGIN,
  origin: API_ORIGIN,
  loginPageUrl: `${API_ORIGIN}/Login.aspx`,
  sessionCheckUrl: `${API_ORIGIN}/EPCR.aspx?menu=72`,
  forgotPasswordUrl: `${API_ORIGIN}/forgotPassword.aspx`,
  loginUrl: `${API_ORIGIN}/Login.aspx?type=login`,
  requestHandlerUrl: `${API_ORIGIN}/RequestHandler.ashx`,
} as const;
