export class UpdateCertificateHistoryDto {
  certificate_name?: string;
  certificate_number?: string;
  certificate_type?: number;
  organizer?: string;
  issued_date?: string;
  expired_date?: string;
  issued_place?: string;
  score?: number;
  url?: string;
  file_path?: string;
  note?: string;
}
