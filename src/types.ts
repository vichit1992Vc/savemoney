export interface Transaction {
  id: string;
  timestamp: string;      // Timestamp
  date: string;           // កាលបរិច្ឆេទ
  day: number;            // ថ្ងៃទី
  month: number;          // ខែ
  year: number;           // ឆ្នាំ
  memberName: string;     // គោត្តនាមនិងនាម
  savings: number;        // ចំនួនប្រាក់សន្សំ
  loanIssued: number;     // ចំនួនប្រាក់កម្ចី
  interestPaid: number;   // ចំនួនការប្រាក់
  loanRepaid: number;     // ចំនួនប្រាក់សងត្រឡប់
  note: string;           // បញ្ជីកម្ជី
}

export interface Member {
  name: string;
  totalSavings: number;
  totalLoanIssued: number;
  totalInterestPaid: number;
  totalLoanRepaid: number;
  currentLoanBalance: number; // loanIssued - loanRepaid
  transactionCount: number;
  lastActive: string;
}

export interface MonthSummary {
  month: number;
  year: number;
  totalSavings: number;
  totalLoansIssued: number;
  totalInterestCollected: number;
  totalLoanRepayments: number;
  transactionCount: number;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  type: 'info' | 'warning' | 'success';
}
