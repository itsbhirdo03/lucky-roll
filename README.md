# Lucky Roll – Yahtzee

Lucky Roll is a browser-based Yahtzee game built with HTML, CSS, and JavaScript. It recreates the classic dice game with a customizable player experience, interactive dice, a scoring system, and an optional computer opponent.

## Features

- **Multiple Game Modes:** Play solo, against another player, or against the computer.
- **Interactive Dice:** Roll five dice up to three times per turn. Select individual dice to hold or release before rolling again.
- **Official Yahtzee Scoring Categories:** Includes all 13 scoring categories.
- **Automatic Score Calculation:** Calculates possible scores, subtotals, bonuses, and grand totals.
- **Upper Section Bonus:** Earn 35 bonus points by scoring at least 63 points in the upper section.
- **Yahtzee Bonuses:** Earn an additional 100 points for subsequent Yahtzees after scoring 50 points in the Yahtzee category.
- **Computer Opponent:** The computer evaluates potential dice combinations and selects a scoring category based on simulated outcomes.
- **Automatic Game Saving:** Game progress is saved in the browser's local storage and restored when the page is reopened.
- **Responsive Design:** The interface adjusts to desktop and mobile screen sizes.

## Project Structure

The project consists of three files:

| File | Description |
|---|---|
| `index.html` | Defines the game's page structure, interface elements, buttons, dice area, scorecard, and modal windows. |
| `style.css` | Controls the visual appearance, layout, colors, animations, and responsive styling. |
| `game.js` | Contains the game logic, dice mechanics, scoring calculations, player management, computer opponent, and save/load functionality. |

## Getting Started

### Requirements

- A modern web browser.
- No additional software, frameworks, or external libraries are required.

### Installation

1. Download or clone the project files.
2. Place `index.html`, `style.css`, and `game.js` in the same folder.
3. Open `index.html` in a web browser.
4. Select a game mode and enter the player name.
5. Select **START** to begin playing.

## How to Play

1. Start a new game and select one of the available modes:
   - Solo
   - Two Players
   - Vs Computer
2. Roll the five dice.
3. Select any dice you want to hold.
4. Roll the remaining dice again, if desired.
5. You may roll up to three times during each turn.
6. After rolling, select an available scoring category.
7. Each scoring category can only be used once per player.
8. Continue until all 13 categories have been completed.
9. The player with the highest total score wins.

## Scoring System

### Upper Section

| Category | Scoring Rule |
|---|---|
| Ones | Sum of all dice showing 1 |
| Twos | Sum of all dice showing 2 |
| Threes | Sum of all dice showing 3 |
| Fours | Sum of all dice showing 4 |
| Fives | Sum of all dice showing 5 |
| Sixes | Sum of all dice showing 6 |

**Upper Section Bonus:** An additional 35 points are awarded when the upper section subtotal reaches 63 or higher.

### Lower Section

| Category | Scoring Rule |
|---|---|
| Three of a Kind | Sum of all dice when at least three match |
| Four of a Kind | Sum of all dice when at least four match |
| Full House | 25 points for three of one number and two of another |
| Small Straight | 30 points for a sequence of four consecutive numbers |
| Large Straight | 40 points for a sequence of five consecutive numbers |
| Yahtzee | 50 points when all five dice match |
| Chance | Sum of all five dice |

### Additional Yahtzee Bonus

After scoring 50 points in the Yahtzee category, each additional Yahtzee earns 100 bonus points.

## Game Controls

- **New Game:** Start a new game and select a game mode.
- **Roll Dice:** Roll the available dice.
- **Hold Dice:** Click individual dice to hold or release them.
- **How to Play:** View the in-game instructions.
- **Reset Game:** Restart the current game while keeping the same players.
- **Sound:** Toggle the sound setting.
- **Scorecard:** View available categories, possible scores, and recorded scores.

## Technical Details

### HTML – `index.html`
Provides the main application structure, including:
- Game header and round information.
- Dice table and roll controls.
- Player information and scoreboard.
- Official scorecard.
- Game settings and modal dialogs.

### CSS – `style.css`
Provides:
- Navy and gold visual theme.
- Responsive two-column desktop layout.
- Mobile-friendly single-column layout.
- Dice styling and rolling animations.
- Scorecard, player cards, buttons, and modal styling.

### JavaScript – `game.js`
Handles:
- Player creation and game initialization.
- Dice rolling and holding mechanics.
- Score calculations and validation.
- Upper-section and Yahtzee bonuses.
- Computer opponent decision-making.
- Turn and round management.
- Local storage saving and loading.
- Winner determination and game notifications.

## Data Storage

Lucky Roll uses browser `localStorage` to save game progress under the key `simpleYahtzee`.

Saved information includes:
- Player names and game modes.
- Current player and round.
- Dice values and held dice.
- Recorded category scores.
- Bonus points.
- Game completion status.

Saved progress is specific to the browser and device being used. Clearing browser storage may remove saved game data.

## Technologies Used

- **HTML5** – Page structure and game interface.
- **CSS3** – Styling, layout, animations, and responsive design.
- **JavaScript (Vanilla JS)** – Game mechanics, scoring, player management, and computer opponent.
- **Browser Local Storage** – Game progress persistence.

## Future Improvements

Potential enhancements include:
- Functional sound effects and background music.
- A working Clear Saved Game control.
- Improved computer opponent strategy.
- Online multiplayer functionality.
- Additional game statistics and player history.
## License

No specific software license is included with the supplied project files.
