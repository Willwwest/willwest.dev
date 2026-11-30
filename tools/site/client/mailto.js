// Shared by the email-draft clients (estimator.js on /pricing/, book.js on /book/). No side
// effects: importing it changes nothing on the page.
//
// R17: a draft link must stay under about 1,800 characters, measured on the finished, encoded
// mailto URL (UTF-8 escapes and CRLF line breaks included). A draft of MAILTO_LIMIT characters
// or more is refused before the mail client sees it, so no client truncates the buyer's text.
export const MAILTO_LIMIT = 1800;
