/**
 * Distinguishes version conflicts from malformed or unauthorized writes.
 * @param {Object} response Schreibantwort mit optionalem HTTP-Status und Fehlerkörper.
 * @returns {boolean} Ob erneutes Lesen und Abgleichen zulässig ist.
 */
function retryable(response) {
  if (!response.statusCode) return true;
  if ([200, 429, 500, 502, 503, 504].includes(response.statusCode)) return true;
  const reason = response.body?.error?.status;
  return [400, 409, 412].includes(response.statusCode)
    && ['FAILED_PRECONDITION', 'ABORTED', 'ALREADY_EXISTS'].includes(reason);
}


return $input.all().map((item, index) => {
  if (!retryable(item.json)) throw new Error('Quota commit rejected: ' + item.json.statusCode);
  return { json: $('Kontingent-Kontext').itemMatching(index).json, pairedItem: { item: index } };
});
