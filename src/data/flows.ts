type FinalStep = {
  final: true;
  title: string;
  detail: string;
};

type ChoiceStep<StateName extends string> = {
  final?: false;
  question: string;
  detail?: string;
  yes: StateName;
  no: StateName;
  yesLabel?: string;
  noLabel?: string;
};

type NextStep<StateName extends string> = {
  final?: false;
  question: string;
  detail?: string;
  next: StateName;
};

export type Flow<StateName extends string> = {
  initial: StateName;
  states: Record<StateName, FinalStep | ChoiceStep<StateName> | NextStep<StateName>>;
};

export const preOpFlow = {
  initial: 'initial',
  states: {
    initial: {
      question: 'Has the SGLT2i been ceased appropriately?',
      detail:
        'For procedures requiring a stay of one or more days in hospital, or procedures requiring bowel preparation including colonoscopy, SGLT2i should be withheld 2 days prior to the procedure and the day of procedure. For day stay procedures including gastroscopy, SGLT2i should be withheld for the day of procedure only. Fasting before and after the procedure should be minimised.',
      yes: 'withHeldWell',
      no: 'continuedWell',
    },
    withHeldWell: {
      question: 'Is the patient clinically well?',
      yes: 'ketones',
      no: 'insulinDeficientUnwell',
    },
    continuedWell: {
      question: 'Is the patient clinically well?',
      yes: 'insulinDeficientUnwell',
      no: 'cancel',
    },
    insulinDeficientUnwell: {
      question: "What is the patient's HbA1c?",
      yesLabel: '> 9%',
      noLabel: '≤ 9%*',
      detail: '*or unavailable',
      yes: 'cancel',
      no: 'ketones',
    },
    ketones: {
      question: "Check patient's ketones",
      yesLabel: '> 1.0',
      noLabel: '≤ 1.0',
      detail: 'Measured in mmol/L',
      yes: 'checkBE',
      no: 'proceed',
    },
    checkBE: {
      question: 'What is the standard base excess?',
      yesLabel: '≥ -5',
      noLabel: '< -5',
      detail: 'Request urgent ABG/VBG',
      yes: 'contactEndo',
      no: 'DKA',
    },
    cancel: {
      final: true,
      title: 'Cancel',
      detail:
        'Strongly consider cancellation of non-urgent procedures regardless of ketones, due to high risk of DKA. If ketones > 1.0, urgent ABG/VBG and if standard base excess < -5 treat as presumed DKA.',
    },
    proceed: {
      final: true,
      title: 'Proceed',
      detail:
        'Proceed if the patient is clinically well. Consider checking BGL and ketones every hour intraoperatively.',
    },
    contactEndo: {
      final: true,
      title: 'Contact endocrinology',
      detail:
        'Contact endocrinology for advice and post-op follow up. Consider proceeding with surgery with concurrent dextrose and variable rate insulin infusion with hourly BGL and ketone monitoring. Alternatively, 50 ml 50% dextrose and 2-4 units insulin bolus can be considered.',
    },
    DKA: {
      final: true,
      title: 'Postpone surgery',
      detail: 'Suspect DKA. Commence DKA insulin/dextrose infusion and contact endocrinology.',
    },
  },
} satisfies Flow<
  | 'initial'
  | 'withHeldWell'
  | 'continuedWell'
  | 'insulinDeficientUnwell'
  | 'ketones'
  | 'checkBE'
  | 'cancel'
  | 'proceed'
  | 'contactEndo'
  | 'DKA'
>;

export const postOpFlow = {
  initial: 'initial',
  states: {
    initial: {
      question: 'Patient usually prescribed a SGLT2i',
      next: 'repeatKetones',
    },
    repeatKetones: {
      question: 'Repeat ketones and glucose in PACU',
      detail: "What is the patient's ketone result? (mmol/L)",
      yesLabel: 'Ketones > 1.0',
      noLabel: 'Ketones ≤ 1.0',
      yes: 'checkBE',
      no: 'daySurgery',
    },
    checkBE: {
      question: 'Obtain an arterial or venous blood gas',
      detail: 'What is the standard base excess?',
      yesLabel: '≥ -5',
      noLabel: '< -5',
      yes: 'daySurgery',
      no: 'DKA',
    },
    daySurgery: {
      question: 'Day surgery?',
      detail: 'Is the patient expected to be discharged the day of the procedure?',
      yesLabel: 'Yes',
      noLabel: 'No',
      yes: 'discharge',
      no: 'inpatient',
    },
    inpatient: {
      final: true,
      title: 'Inpatient monitoring',
      detail:
        'Recheck ketones and blood glucose every 1 hour in PACU, then 2 hourly on ward for 8 hours, then 4 hourly until eating and drinking normally again. Only restart SGLT2i when eating and drinking and close to discharge (usually 3-5 days after major surgery).',
    },
    DKA: {
      final: true,
      title: 'Metabolic acidosis',
      detail:
        'Suspect DKA. Contact endocrinology and start DKA insulin/dextrose infusion. Consider an HDU bed for close monitoring.',
    },
    discharge: {
      final: true,
      title: 'Discharge guidance',
      detail:
        'Check BGL and ketones every 2 hours until eating and drinking normally. Resume SGLT2i when the patient returns to full oral intake. Advise patients to check blood glucose and ketones at home if feeling unwell in the week following surgery. Consider overnight admission if vomiting/poor oral intake and persistent ketosis. If ketones > 1.0, consider 50 ml 50% dextrose and 2-4 units insulin bolus to facilitate ketone clearance, followed by BGL and ketone checks at 15 minutes and hourly, and VBG for potassium 1 hour later.',
    },
  },
} satisfies Flow<
  | 'initial'
  | 'repeatKetones'
  | 'checkBE'
  | 'daySurgery'
  | 'inpatient'
  | 'DKA'
  | 'discharge'
>;