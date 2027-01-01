/**
 * Claims made by the makers about themselves. They do not belong to DigiTech
 * Australasia. Nothing here is displayed: use approvedClaims() and only set
 * approved to true once the client has confirmed it in writing.
 */
export type Claim = { text: string; belongsTo: string; approved: boolean };

export const claims: Claim[] = [
  { text: "25+ years of industry experience", belongsTo: "Weightec Automations", approved: false },
  { text: "150+ clients", belongsTo: "Weightec Automations", approved: false },
  { text: "CE marking", belongsTo: "Weightec Automations", approved: false },
  { text: "OIML R76 approval (WT-GMT-P1)", belongsTo: "Weightec Automations", approved: false },
  { text: "Trade approved option (Industrial Platform Scales)", belongsTo: "Weightec Automations", approved: false },
  { text: "Explosion-proof versions of several controllers", belongsTo: "Weightec Automations", approved: false },
  { text: "University and government partners", belongsTo: "FZ Evergreen Agro Tech", approved: false },
];

export const approvedClaims = () => claims.filter((c) => c.approved);
