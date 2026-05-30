import { ExtractedSignals } from
"../Interface/ExtractionPipeline/IExtractedSignals";

export function isStrongIdentity(
  signals: ExtractedSignals
): boolean {

  const mrnFacilityStrong =

    !!signals.mrn &&
    !!signals.facility;

  const demographicsStrong =

    !!signals.normalizedName &&
    !!signals.dob &&
    !!signals.gender;

  return mrnFacilityStrong || demographicsStrong;
}