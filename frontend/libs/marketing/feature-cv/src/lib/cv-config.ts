/**
 * Non-text settings of the /cv page. Texts (name, role, jobs...) are in
 * src/i18n/{pl,en}.json; replace the [bracketed] placeholders there.
 */
export interface CvConfig {
  /** Link to the CV file; empty means "not available yet". */
  cvPdfUrl: string;
  /** Shown in "replies within X business days". */
  replyDays: string;
  /** Router link of the second project; empty renders it without a link. */
  otherProjectLink: string;
}

export const CV_CONFIG: Readonly<CvConfig> = {
  cvPdfUrl: '',
  replyDays: '[X]',
  otherProjectLink: '',
};
