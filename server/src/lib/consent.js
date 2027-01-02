const CONSENT_VERSION = "2027-01-02";

function hasPersonalDataConsent(body) {
  return body?.personalDataConsent === true;
}

function consentRecord() {
  return {
    personalDataConsent: true,
    personalDataConsentAt: new Date(),
    personalDataConsentVersion: CONSENT_VERSION,
  };
}

module.exports = { CONSENT_VERSION, hasPersonalDataConsent, consentRecord };
