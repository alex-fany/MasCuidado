const LEGAL_VERSION = '2026-12-03';

const hasLegalAcceptance = body => body?.acceptedPolicies === true && body?.legalVersion === LEGAL_VERSION;

// La fecha se asigna en la base de datos; nunca se toma del navegador.
const legalAcceptanceRecord = () => ({ privacyVersion: LEGAL_VERSION, termsVersion: LEGAL_VERSION });

module.exports = { LEGAL_VERSION, hasLegalAcceptance, legalAcceptanceRecord };
