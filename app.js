/**
 Todo In this project:-
 1. TimeOut for each move.
 2. Chat feature between players.
 3. for beginners, show possible moves on piece selection. (highlight squares)
 4. When we check/checkmate, show a message to both players.
 5. when we cut a piece, play a sound.
 6 . Save game state to database for resuming later.
 7. Allow players to choose colors.
 8. Implement a lobby system for multiple games.
 9. Add player profiles and stats tracking.
 10. Implement undo move feature with limitations.
 **/

const expreess = require('express');
const socketIO = require('socket.io');
const http = require('http');
const { Chess } = require('chess.js');
const path = require('path');

const app = expreess(); 

const server = http.createServer(app);
const io = socketIO(server);

const chess = new Chess();
let players = {};
let currentPlayer = 'w';

app.set('view engine', 'ejs');
app.use(expreess.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.render('index',{ title: 'Chess Game' });
});

io.on('connection', (uniquesocket) => {
    console.log('A user connected');

    if (!players.white) {
        players.white = uniquesocket.id;
        uniquesocket.emit('playerRole', 'w');
        
        // If black is already connected, start the game
        if (players.black) {
            io.emit('gameStart');
        }
    } else if (!players.black) {
        players.black = uniquesocket.id;
        uniquesocket.emit('playerRole', 'b');
        
        // If white is already connected, start the game
        if (players.white) {
            io.emit('gameStart');
        }
    } else {
        uniquesocket.emit('spectatorRole'); // Spectator
    }

    uniquesocket.on('disconnect', () => {
        if(uniquesocket.id === players.white) {
            delete players.white;
        } else if(uniquesocket.id === players.black) {
            delete players.black;
        }
    });

    // Store last few moves for undo
    const moveHistory = [];
    const MAX_UNDO_MOVES = 10;

    uniquesocket.on('move', (move) => {
        try {
            if(chess.turn() === 'w' && uniquesocket.id !== players.white) return;
            if(chess.turn() === 'b' && uniquesocket.id !== players.black) return;

            const result = chess.move(move);
            
            if(result) {
                currentPlayer = chess.turn();
                moveHistory.push({
                    fen: chess.fen(),
                    move: move,
                    player: uniquesocket.id
                });
                
                // Keep only last MAX_UNDO_MOVES moves
                if (moveHistory.length > MAX_UNDO_MOVES) {
                    moveHistory.shift();
                }
                
                io.emit('move', move);
                io.emit('boardState', chess.fen());
            }
            else {
                console.log('Invalid move attempted', move);
                uniquesocket.emit('invalidMove', move);
            }
        } catch(err) {
            console.log('Error', err);
            uniquesocket.emit('invalidMove', move);
        }
    });

    uniquesocket.on('requestUndo', () => {
        // Only allow undo for the last move and only by the player who didn't make the move
        const lastMove = moveHistory[moveHistory.length - 1];
        if (!lastMove) return;

        const isWhiteRequesting = uniquesocket.id === players.white;
        const isBlackRequesting = uniquesocket.id === players.black;
        
        // Can only undo opponent's move
        if ((isWhiteRequesting && lastMove.player === players.white) ||
            (isBlackRequesting && lastMove.player === players.black)) {
            uniquesocket.emit('undoRejected', 'Cannot undo your own move');
            return;
        }

        // Remove the last move
        moveHistory.pop();
        
        // Load the previous position
        const previousFen = moveHistory.length > 0 ? 
            moveHistory[moveHistory.length - 1].fen : 
            new Chess().fen(); // Initial position
            
        chess.load(previousFen);
        
        // Notify all clients
        io.emit('moveUndone', previousFen);
        io.emit('boardState', previousFen);
    });
});

server.listen(3000, () => {
    console.log('Server is running on port 3000');
});