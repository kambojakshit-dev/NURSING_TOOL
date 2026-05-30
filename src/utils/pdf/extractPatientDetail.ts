export interface PatientSummary {
  testCaseId: string;
  //   testType: string;
  patientName: string;
  patientGender: string;
  patientDOB: string;
  patientAge: number;
  fileUrl: string;
}

export const parsePatientSummary = (
  text: string,
  fileUrl: string,
  documentId: string
): PatientSummary => {

  // STRICT: Only match PATIENT NAME label
  const patientNameMatch = text.match(
    /PATIENT NAME:\s*([^\n\r]+)/i
  );

  const dobMatch =
    text.match(/DOB:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i) ||
    text.match(/DATE OF BIRTH:\s*(\d{1,2}\/\d{1,2}\/\d{4})/i);

  const genderMatch =
    text.match(/Gender:\s*(male|female)/i) ||
    text.match(/Sex:\s*(male|female)/i);

  let patientName = patientNameMatch?.[1]?.trim() ?? "";

  if (patientName !== "") {
    patientName = patientName
      .replace(/\s*(PATIENT|MRN|#|DATE:).*$/i, "")
      .trim();
  }
  const patientDOB = dobMatch?.[1] ?? "";

  const patientAge =
    patientDOB !== ""
      ? Math.floor(
        (Date.now() - new Date(patientDOB).getTime()) /
        (365.25 * 24 * 60 * 60 * 1000)
      )
      : 0;

  return {
    testCaseId: documentId,
    patientName,
    patientGender: genderMatch?.[1]?.toLowerCase() ?? "",
    patientDOB,
    patientAge,
    fileUrl
  };
};
