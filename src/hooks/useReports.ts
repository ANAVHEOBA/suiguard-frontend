// React Query hooks for bug reports

import { useQuery } from '@tanstack/react-query';
import {
  fetchProgramReports,
  fetchReport,
  fetchReportContent,
  fetchResearcherReports,
  type BugReport,
  type ReportContent,
} from '@/lib/sui/reportQueries';

/**
 * Hook to fetch all reports for a bounty program
 */
export function useProgramReports(programId: string | undefined) {
  return useQuery<BugReport[], Error>({
    queryKey: ['programReports', programId],
    queryFn: () => fetchProgramReports(programId!),
    enabled: !!programId,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute
  });
}

/**
 * Hook to fetch a single report by ID
 */
export function useReport(reportId: string | undefined) {
  return useQuery<BugReport | null, Error>({
    queryKey: ['report', reportId],
    queryFn: () => fetchReport(reportId!),
    enabled: !!reportId,
    staleTime: 30000,
  });
}

/**
 * Hook to fetch report content from Walrus
 */
export function useReportContent(walrusBlobId: Uint8Array | undefined) {
  return useQuery<ReportContent, Error>({
    queryKey: ['reportContent', walrusBlobId ? Array.from(walrusBlobId).join(',') : undefined],
    queryFn: () => fetchReportContent(walrusBlobId!),
    enabled: !!walrusBlobId,
    staleTime: 300000, // 5 minutes (content doesn't change)
  });
}

/**
 * Hook to fetch all reports by a researcher
 */
export function useResearcherReports(researcherAddress: string | undefined) {
  return useQuery<BugReport[], Error>({
    queryKey: ['researcherReports', researcherAddress],
    queryFn: () => fetchResearcherReports(researcherAddress!),
    enabled: !!researcherAddress,
    staleTime: 30000,
    refetchInterval: 60000,
  });
}
