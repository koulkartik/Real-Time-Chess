# Welcome to my Chess App

# Technologies used:
1. Node.js
2. Express
3. socket.io — for real-time communication
4. chess.js — for chess move validation and game logic

# Plan:
1. Initialization:
    a. Socket and chess object are initialized.
    b. Board element is selected from the DOM.
    c. Initial values for draggedPiece,sourceSquare,and playerRole are set to null.

2. Initial Board Rendering:
    a. renderBoard() is called to display the initial state of the chessboard.

3. Drag-and-Drop Functionality:
    a. renderBoard() sets up drag-and-drop event listeners for each piece and square.
    b. Pieces are draggable based on the players role.
    c. When a piece is dragged, draggedPiece and sourceSquare are set.
    d. When a piece is dropped,handleMove() is called to handle the move logic and emit it to the server.

4. Socket Event Handling ---> Client , Server

# Variables Client Side
1. Socket:- Connection to the server using Socket.Io.
2. Chess:- An instance of the chess class.
3. BoardElement:- DOM Element with the ID "Chessboard".
4. DraggedPiece:- The piece being dragged during a drag-and-drop action.
5. SourceSquare:- Stores the starting square of the dragged piece.
6. PlayerRole:- Holds the role of the player(Eg. "W" for white,"B" for black, or null for a spectator).

# Functions Client Side
1. RenderBoard:- Renders the chessboard,set up pieces and squares, adds event listeners for drag-and-drop functionality,updates board orientation.
2. HandleMove:- Constructs a move object,emits a "move" event through the socket. 
3. GetPieceUnicode:- Returns the unicode character for a given chess piece.

# Socket Client Side
1. Socket.On("PlayerRole"):- Sets the player's role,calls `renderBoard` to update the board.
2. Socket.On("SpectatorRole"):- Sets `playerRole` to null,calls `renderBoard` to update the board.
3. Socket.On("BoardState"):- Loads a FEN string into the chess game, calls `renderBoard` to update the board. 
4. Socket.On("Move"):- Applies a move to the chess game, calls `renderBoard` to update the board. 