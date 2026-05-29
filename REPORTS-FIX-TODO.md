# Report Page Fixes TODO

## Current Issues:
- Reports.jsx getReport call missing year param
- Backend getMonthlyReport no year filter
- Seed no year field

## Steps:
- [ ] 1. Edit Reports.jsx: add year filter, call getReport(month, year = new Date().getFullYear())
- [ ] 2. Edit salaryController.js: filter by month && year if provided
- [ ] 3. Edit seed.js: add year: '2024' to Salary.create
- [ ] 4. Run seed/restart backend
- [ ] 5. Test Reports page selects month/year, shows data
