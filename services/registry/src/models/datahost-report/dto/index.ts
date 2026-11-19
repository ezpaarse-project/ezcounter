export * from './create';
export * from './read';
export * from './update';

export type DataHostReportID = {
  dataHostId: string;
  releaseId: '5' | '5.1';
  reportId: string;
};
