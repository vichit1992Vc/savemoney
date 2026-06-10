import { Transaction } from '../types';

export interface ExportResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

/**
 * Creates a brand new Google Sheet in the user's Google Drive and populates it with all transaction records
 */
export async function createAndPopulateGoogleSheet(
  accessToken: string,
  transactions: Transaction[]
): Promise<ExportResult> {
  // 1. Create a spreadsheet file with metadata
  const sheetTitle = `សៀវភៅកត់ត្រាសហគមន៍សន្សំប្រាក់ - ${new Date().toLocaleDateString('km-KH')}`;
  
  const createResponse = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: {
        title: sheetTitle
      }
    })
  });

  if (!createResponse.ok) {
    const errData = await createResponse.json().catch(() => ({}));
    throw new Error(errData?.error?.message || 'ការបង្កើត Google Sheet មិនជោគជ័យទេ។');
  }

  const spreadsheet = await createResponse.json();
  const spreadsheetId = spreadsheet.spreadsheetId;
  const spreadsheetUrl = spreadsheet.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // 2. Populate the spreadsheet with transaction columns and formats
  await populateSheetData(accessToken, spreadsheetId, transactions);

  return {
    spreadsheetId,
    spreadsheetUrl
  };
}

/**
 * Sync updates to an existing Google Spreadsheet ID
 */
export async function syncToExistingGoogleSheet(
  accessToken: string,
  spreadsheetId: string,
  transactions: Transaction[]
): Promise<void> {
  // First clear the existing spreadsheet content so we can write fresh clean copy
  const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/A1:Z1000:clear`;
  const clearRes = await fetch(clearUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });

  if (!clearRes.ok) {
    const errData = await clearRes.json().catch(() => ({}));
    throw new Error(errData?.error?.message || 'មិនអាចសម្អាតទិន្នន័យចាស់ដើម្បីធ្វើសមកាលកម្មបានទេ។');
  }

  // Rewrite transaction rows
  await populateSheetData(accessToken, spreadsheetId, transactions);
}

/**
 * Internal helper to write table grid headers and transaction records to a spreadsheet ID
 */
async function populateSheetData(
  accessToken: string,
  spreadsheetId: string,
  transactions: Transaction[]
): Promise<void> {
  // Row headers translated beautifully for Google Sheets
  const headers = [
    'Timestamp (កាលបរិច្ឆេទប្រព័ន្ធ)',
    'កាលបរិច្ឆេទក្នុងសៀវភៅ',
    'ថ្ងៃទី',
    'ខែ',
    'ឆ្នាំ',
    'ឈ្មោះសមាជិក',
    'ប្រាក់សន្សំ (៛)',
    'ប្រាក់កម្ចីបញ្ចេញ (៛)',
    'ការប្រាក់បានបង់ (៛)',
    'ប្រាក់បានសងវិញ (៛)',
    'កំណត់ចំណាំ'
  ];

  // Convert transactions array to native grid format rows
  const rows = transactions.map(t => [
    t.timestamp || '',
    t.date || '',
    t.day || '',
    t.month || '',
    t.year || '',
    t.memberName || '',
    t.savings || 0,
    t.loanIssued || 0,
    t.interestPaid || 0,
    t.loanRepaid || 0,
    t.note || ''
  ]);

  const valueRange = {
    range: 'Sheet1!A1',
    majorDimension: 'ROWS',
    values: [headers, ...rows]
  };

  const updateUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1?valueInputOption=USER_ENTERED`;
  const response = await fetch(updateUrl, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(valueRange)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || 'មិនអាចសរសេរទិន្នន័យចូលទៅកាន់ Google Sheet ទេ។');
  }

  // 3. Optional visual formatting (bold headers)
  await applySheetFormatting(accessToken, spreadsheetId);
}

/**
 * Formats the first row as bold, background slate gray for pristine visual design on Google Sheet
 */
async function applySheetFormatting(accessToken: string, spreadsheetId: string): Promise<void> {
  const formatUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`;
  
  await fetch(formatUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          repeatCell: {
            range: {
              sheetId: 0,
              startRowIndex: 0,
              endRowIndex: 1,
              startColumnIndex: 0,
              endColumnIndex: 11
            },
            cell: {
              userEnteredFormat: {
                backgroundColor: {
                  red: 0.95,
                  green: 0.96,
                  blue: 0.98
                },
                textFormat: {
                  bold: true,
                  fontSize: 10,
                  foregroundColor: {
                    red: 0.1,
                    green: 0.1,
                    blue: 0.1
                  }
                },
                horizontalAlignment: 'CENTER'
              }
            },
            fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)'
          }
        },
        // Auto fit columns width for clean spacing
        {
          autoResizeDimensions: {
            dimensions: {
              sheetId: 0,
              dimension: 'COLUMNS',
              startIndex: 0,
              endIndex: 11
            }
          }
        }
      ]
    })
  }).catch(e => console.warn('Could not apply visual formatting to sheet:', e));
}
