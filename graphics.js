
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let score = 0;
let gameWon = false;



const player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 60,
    height: 20,
    angle: -Math.PI / 2
};

const arc = {
    x: canvas.width / 2,
    y: 200,
    radius: 140
};

let arcRotation = 0;

const balls = [];
const targets = [];

for(let i = 0; i < 5; i++){
    targets.push({
        angle: Math.PI + (i * 0.4),
        radius: 15,
        hit: false
    });
}

canvas.addEventListener("mousemove", function(e){
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const dx = mouseX - player.x;
    const dy = mouseY - player.y;
    player.angle = Math.atan2(dy, dx);
});

canvas.addEventListener("click", function(){
    if(gameWon){
        return;
    }
    balls.push({
        x: player.x,
        y: player.y,
        radius: 8,
        vx: Math.cos(player.angle) * 7,
        vy: Math.sin(player.angle) * 7
    });
});


// Application Stage
// Handles game logic

function updateGame(){
    if(gameWon){
        return;
    }
    arcRotation += 0.01;


    // Move balls
    balls.forEach(function(ball, index){

        ball.x += ball.vx;
        ball.y += ball.vy;
        if(
            ball.x < 0 ||
            ball.x > canvas.width ||
            ball.y < 0 ||
            ball.y > canvas.height
        ){
            balls.splice(index, 1);
        }
    });


    // Collision detection

    balls.forEach(function(ball, ballIndex){
        targets.forEach(function(target){
            if(target.hit){
                return;
            }

            // Geometry Stage
            // Calculate target position

            let targetX =
                arc.x +
                arc.radius *
                Math.cos(target.angle + arcRotation);

            let targetY =
                arc.y +
                arc.radius *
                Math.sin(target.angle + arcRotation);

            let dx = ball.x - targetX;
            let dy = ball.y - targetY;

            let distance =
                Math.sqrt(dx * dx + dy * dy);

            if(distance < ball.radius + target.radius){
                target.hit = true;
                score += 10;
                document.getElementById("score")
                .textContent = score;
                balls.splice(ballIndex, 1);
            }
        });
    });

    let allHit = true;

    targets.forEach(function(target){

        if(!target.hit){

            allHit = false;
        }
    });

    if(allHit){

        gameWon = true;

        document.getElementById("restartBtn")
        .style.display = "inline";
    }
}



// Rasterization Stage
// Draw objects on canvas
function drawGame(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw arc
    ctx.beginPath();
    ctx.arc(
        arc.x,
        arc.y,
        arc.radius,
        Math.PI + arcRotation,
        2 * Math.PI + arcRotation
    );

    ctx.strokeStyle = "blue";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Draw targets
    targets.forEach(function(target){

        if(target.hit){
            return;
        }
        let x =
            arc.x +
            arc.radius *
            Math.cos(target.angle + arcRotation);

        let y =
            arc.y +
            arc.radius *
            Math.sin(target.angle + arcRotation);

        ctx.beginPath();
        ctx.arc(
            x,
            y,
            target.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "red";
        ctx.fill();
    });



    // Draw player cannon

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    ctx.fillStyle = "purple";
    ctx.fillRect(0, -10, 60, 20);
    ctx.restore();



    // Draw balls

    balls.forEach(function(ball){
        ctx.beginPath();
        ctx.arc(
            ball.x,
            ball.y,
            ball.radius,
            0,
            Math.PI * 2
        );
        ctx.fillStyle = "pink";
        ctx.fill();
    });



    // Win message

    if(gameWon){
        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        ctx.fillText(
            "YOU WON! PLAY AGAIN?",
            canvas.width / 2 - 120,
            canvas.height / 2
        );
    }
}



// Main game loop

function gameLoop(){

    updateGame();

    drawGame();

    requestAnimationFrame(gameLoop);
}


// Restart button

document.getElementById("restartBtn")
.addEventListener("click", function(){

    location.reload();
});


// Start game

gameLoop();
