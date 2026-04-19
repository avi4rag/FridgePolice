# FridgePolice

A shared fridge tracking prototype for roommates. Keep track of food items, request portions, approve requests, and handle real-world scenarios like concurrency collisions, spoilage, and inventory discrepancies.

## Features

- **Add Food Items**: Roommates can add food items with quantities (in percentages)
- **Request Portions**: Request specific amounts of shared food items
- **Approve Requests**: Approve or deny portion requests
- **Mark as Eaten**: Update inventory when food is consumed
- **Expiry Handling**: Automatic expiry of pending requests after 24 hours
- **Spoilage Management**: Mark items as spoiled and handle cleanup
- **Missing Item Correction**: Sync app inventory with physical reality
- **Activity Log**: Track all actions with timestamps

## Scenarios Handled

### 1. Concurrency Collision (Double Booking)

Prevents two users from requesting the same portion simultaneously by atomically reducing quantity before creating requests.

### 2. Spoilage Ghost (Stale State)

Handles expired requests and spoiled food with automatic cleanup and manual marking.

### 3. Identical Item Bug (Identity Ambiguity)

Uses unique IDs for all items, even when names are identical.

### 4. Phantom Eater (Reality Desync)

Allows manual correction of inventory when physical items don't match app records.

## Tech Stack

- **Frontend**: React 19
- **State Management**: React useState hooks
- **Styling**: CSS
- **Testing**: Jest + React Testing Library

## Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd fridgepolice
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Adding Items**: Use the "Add Item" form to add food items with name, owner, and initial quantity.

2. **Requesting Portions**: Select an item from the dropdown and specify the amount you want.

3. **Approving Requests**: As the item owner, approve or deny pending requests.

4. **Marking as Eaten**: Update quantities when food is consumed.

5. **Maintenance**:
   - Run expiry checks to clean up old requests
   - Mark spoiled items to remove them from inventory
   - Mark missing items to correct inventory discrepancies

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (irreversible)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is for educational purposes. Feel free to use and modify as needed.
