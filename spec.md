# AHH SplitSense – Smart Expense Splitter

## Current State
New project. No existing backend or frontend code.

## Requested Changes (Diff)

### Add
- Full expense splitting application branded as "AHH SplitSense"
- Groups: create and join expense groups (trips, households, events)
- Participants: add members to a group by name
- Expenses: add an expense with description, amount, currency (USD), payer, and list of participants who share it
- Splits: equal split among selected participants by default
- Balances: calculate net balances per person within a group (who owes whom)
- Settlement suggestions: smart suggestions for minimal transactions to settle all debts
- Expense history: view all expenses in a group with details
- Dashboard: overview of all groups and total outstanding balances

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend (Motoko):
   - Data types: Group, Participant, Expense, Split
   - CRUD for groups: createGroup, getGroups, getGroup
   - CRUD for participants: addParticipant, getParticipants
   - CRUD for expenses: addExpense, getExpenses, deleteExpense
   - Balance computation: getBalances (net per participant)
   - Settlement suggestions: getSettlements (minimal transactions to clear debts)

2. Frontend (React):
   - Landing / dashboard: list of groups with summary of outstanding balances
   - Group detail page: participants, expenses list, balances panel, settlements panel
   - Add group modal
   - Add participant modal
   - Add expense modal (description, amount, payer, split among participants)
   - Expense history list
   - Balance summary cards per participant
   - Settlement suggestions list
   - Branded header with AHH SplitSense logo and name
