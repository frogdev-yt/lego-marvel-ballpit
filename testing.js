function deg2rad(degrees)
{
    return (degrees * Math.PI) / 180;
}

function rad2deg(radians)
{
    console.log(`rads in: ${radians}`);
    return (radians * 180) / Math.PI;
}

function getvectorangle(x,y) // in radians
{
    if (x==0 && y==0)
    {
        return 0;
    }
    else if (x == 0 && y > 0)
    {
        return Math.PI/2;
    }
    else if (x == 0 && y < 0)
    {
        return (3 * Math.PI) / 2;
    }
    else if (x < 0)
    {
        return Math.atan(y/x) + Math.PI;
    }
    else if (y < 0)
    {
        return Math.atan(y/x) + (Math.PI * 2);
    }
    else
    {
        return Math.atan(y/x);
    }
}

const MarblePlayground = {
    /** @type {HTMLCanvasElement} */
    canvas: null,
    /**@type {CanvasRenderingContext2D} */
    ctx: null,
    imagesloaded: 0,
    ballradius: 20,
    balloutline: 4,
    gravconst: -500,
    dampeningfactor: 0.99, // bounciness of ball, multiplier - .99 is good fun
    minvel: 30, // minimum velocity to continue moving
    minangvel: 1,
    lastTime: 0,
    numballs: 161,
    selected: null,
    mousex: 0,
    mousey: 0,
    grabSpeed: 10,
    timescale: 1,
    balls: [
        /* EXAMPLE BALLS
        {
            "name": "beetle",
            "imgurl": "https://cdn.discordapp.com/attachments/756118487553802372/1410673189645844652/path48.png?ex=68b1df49&is=68b08dc9&hm=638052c5cc17e6c3c40d67baea750d07fbc0db03782d1f71c9f8132415f69b1c&",
            "x": 50, // pixels
            "y": 50,
            "velx": 0, // pixels / s
            "vely": 0,
            "rotation": 0, // rad
            "angularvelocity": 0, // rad / s
            "img": null
        },
        {
            "name": "uglything",
            "imgurl": "https://cdn.discordapp.com/attachments/756118487553802372/1410682178534117417/path83.png?ex=68b1e7a8&is=68b09628&hm=4b9e9e76a0bd0f3d2028009a5700b0c5ef151769e30ef6b9ef4671c787413ed9&",
            "x": 150,
            "y": 150,
            "velx": 1000,
            "vely": 0,
            "rotation": 0, // roughly 15 deg
            "angularvelocity": 0,
            "img": null
        }
        */
    ],
    init() {
        // populate balls list based on files or smth
        for (let i = 1;i<=this.numballs;i++)
        {
            this.balls.push(
                {
                    "imgurl": "assets/images/path" + i + ".png",
                    "x": Math.random() * this.canvas.width,
                    "y": Math.random() * this.canvas.height,
                    "velx": 0,
                    "vely": 0,
                    "rotation": 0,
                    "angularvelocity": 0,
                    "img": null
                }
            );
        }

        // load images
        this.balls.forEach((ball,index) => {
            const img = new Image(94,94);
            img.src = ball.imgurl;
            console.log("waiting for img load");
            img.onerror = (e) => console.error("Image failed:", img.src, e);
            img.onload = () => {
                console.log(`ball ${index} loaded`);
                this.imagesloaded++;
                console.log(this.imagesloaded);
                if (this.imagesloaded == this.balls.length)
                {
                    console.log("all balls loaded");
                    requestAnimationFrame(this.updateBalls);
                }
            };
            ball.img = img;
            console.log("image set");
        });
        // bind functions
        this.updateBalls = this.updateBalls.bind(this);
    },
    reset() {
        let newballs = [];
        // populate balls list based on files or smth
        let imgnum = 1;
        for (let i = 1;i<=this.numballs;i++)
        {
            if (imgnum > 161)
            {
                imgnum = 1;
            }
            newballs.push(
                {
                    "imgurl": "assets/images/path" + imgnum + ".png",
                    "x": Math.random() * this.canvas.width,
                    "y": Math.random() * this.canvas.height,
                    "velx": 0,
                    "vely": 0,
                    "rotation": 0,
                    "angularvelocity": 0,
                    "img": null
                }
            );
            imgnum++;
        }
        // load images
        this.imagesloaded = 0;
        newballs.forEach((ball,index) => {
            const img = new Image(94,94);
            img.src = ball.imgurl;
            console.log("waiting for img load");
            img.onerror = (e) => console.error("Image failed:", img.src, e);
            img.onload = () => {
                console.log(`ball ${index} loaded`);
                this.imagesloaded++;
                console.log(this.imagesloaded);
                if (this.imagesloaded == newballs.length)
                {
                    console.log("all balls loaded");
                    this.balls = newballs;
                }
            };
            ball.img = img;
            console.log("image set");
        });
    },
    grabBall(e) {
        // grab ball nearest to cursor
        this.balls.forEach((ball,index) => {
            this.mousex = e.clientX;
            this.mousey = this.canvas.height - e.clientY;
            if (Math.sqrt((this.mousex - ball.x) ** 2 + (this.mousey - ball.y) ** 2) < this.ballradius) {
                this.selected = index;
                console.log(this.selected);
            }
        });
    },
    releaseBall() {
        this.selected = null;
    },
    updateMousePos(e) {
        this.mousex = e.clientX;
        this.mousey = this.canvas.height - e.clientY;
    },
    // NONE OF THIS IS REAL PHYSICS IT IS ALL MY ARBITRARY CONSTRUCTS TO MAKE IT LOOK FUNNY
    physicsCalcs (deltaTime) {
        // if the thing was tabbed out for a really long time, pause it
        if (deltaTime > 1)
        {
            deltaTime = 0.005;
        }

        // if a mf being dragged, set its velocity to go towards the cursor
        

        // otherwise, update each pos / rot based on velocity and gravity
        this.balls.forEach((ball,index) => {
            if (this.selected == index)
            {
                ball.velx = (this.mousex - ball.x) * this.grabSpeed;
                ball.vely = (this.mousey - ball.y) * this.grabSpeed;
                ball.x += ball.velx * deltaTime;
                ball.y += ball.vely * deltaTime;
            } else {
                ball.vely += this.gravconst * deltaTime * this.timescale;
                ball.x += ball.velx * deltaTime * this.timescale;
                ball.y += ball.vely * deltaTime * this.timescale;
            }

            ball.rotation += ball.angularvelocity * deltaTime * this.timescale;
            // if (Math.sqrt(ball.velx ** 2 + ball.vely ** 2) >= this.minvel)
            // {
                
            // }
        });

        // check for collisions
        for (let i = 0;i<this.balls.length;i++)
        {
            const ball = this.balls[i];
            let normalangle = 0;
            let tangentvel = 0;
            // first check wall collisions - hard coded as frick but idc
            // right wall
            if (ball.x + this.ballradius > this.canvas.width)
            {
                normalangle = Math.PI;
                tangentangle = normalangle - (Math.PI / 2);
                tangentvel = Math.cos(tangentangle - getvectorangle(ball.velx,ball.vely)) * Math.sqrt(ball.velx ** 2 + ball.vely ** 2);
                ball.angularvelocity = tangentvel / this.ballradius;
                console.log();
                ball.x = this.canvas.width - this.ballradius;
                ball.velx = -ball.velx * this.dampeningfactor;
                ball.angularvelocity *= this.dampeningfactor;
            }
            // left wall
            if (ball.x - this.ballradius < 0)
            {
                normalangle = 0;
                tangentangle = normalangle - (Math.PI / 2);
                tangentvel = Math.cos(tangentangle - getvectorangle(ball.velx,ball.vely)) * Math.sqrt(ball.velx ** 2 + ball.vely ** 2);
                ball.angularvelocity = tangentvel / this.ballradius;
                ball.x = this.ballradius;
                ball.velx = -ball.velx * this.dampeningfactor;
                ball.angularvelocity *= this.dampeningfactor;
            }
            // floor
            if (ball.y - this.ballradius < 0)
            {
                normalangle = Math.PI/2;
                tangentangle = normalangle - (Math.PI / 2);
                tangentvel = Math.cos(tangentangle - getvectorangle(ball.velx,ball.vely)) * Math.sqrt(ball.velx ** 2 + ball.vely ** 2);
                ball.angularvelocity = tangentvel / this.ballradius;
                ball.y = this.ballradius;
                ball.vely = -ball.vely * this.dampeningfactor;
                ball.velx *= this.dampeningfactor;
                ball.angularvelocity *= this.dampeningfactor;
            }
            // ceiling
            if (ball.y + this.ballradius > this.canvas.height)
            {
                normalangle = (3*Math.PI)/2;
                tangentangle = normalangle - (Math.PI / 2);
                tangentvel = Math.cos(tangentangle - getvectorangle(ball.velx,ball.vely)) * Math.sqrt(ball.velx ** 2 + ball.vely ** 2);
                ball.angularvelocity = tangentvel / this.ballradius;
                ball.y = this.canvas.height - this.ballradius;
                ball.vely = -ball.vely * this.dampeningfactor;
                ball.angularvelocity *= this.dampeningfactor;
            }

            // assuming infinite friction for angular velocity calcs
            // for all collisions, velocity change is based on surface normal of thing collided with and current velocity
            // momentum is distributed evenly between the objects
            // sideways velocity vs angular velocity
            // for 1 u movement on a surface it will need to rotate 1 u worth of circumference => in rads = rightmovement/circumference*2pi
            // first, log normalangle - velangle
            // velocity tangent to surface = 
            
            
            // then check other ball collisions, only checks each once
            for (let j = i+1;j<this.balls.length;j++)
            {
                const collider = this.balls[j];
                const distbetweenballs = Math.sqrt((collider.x - ball.x) ** 2 + (collider.y - ball.y) ** 2);
                if (distbetweenballs < 2 * this.ballradius)
                {
                    const overlap = (2 * this.ballradius) - distbetweenballs;
                    // balls are intersecting
                    // first, deintersect them
                    const collisionnormal = getvectorangle(ball.x - collider.x,ball.y - collider.y);
                    ball.x += Math.cos(collisionnormal) * (overlap / 2);
                    ball.y += Math.sin(collisionnormal) * (overlap / 2);
                    collider.x -= Math.cos(collisionnormal) * (overlap / 2);
                    collider.y -= Math.sin(collisionnormal) * (overlap / 2);
                    
                    
                    // then, update vel
                    // angular velocities first cause why not
                    const collisiontangent = collisionnormal - (Math.PI / 2);

                    // some kind of tinkering needs to be done here, a minus or something somewhere
                    const balltangentvel = Math.cos(collisiontangent - getvectorangle(ball.velx,ball.vely)) * Math.sqrt(ball.velx ** 2 + ball.vely ** 2);
                    const colltangentvel = -Math.cos(collisiontangent - getvectorangle(collider.velx,collider.vely)) * Math.sqrt(collider.velx ** 2 + collider.vely ** 2);
                    ball.angularvelocity = (balltangentvel - colltangentvel) / this.ballradius;
                    collider.angularvelocity = (colltangentvel - balltangentvel) / this.ballradius;

                    // swap velocities in the direction of the normal - completely elastic collisions because I want bouncy marbles
                    const ballvelinnormaldir = Math.cos(collisionnormal - getvectorangle(ball.velx,ball.vely)) * Math.sqrt(ball.velx ** 2 + ball.vely ** 2);
                    const collvelinnormaldir = Math.cos(collisionnormal - getvectorangle(collider.velx,collider.vely)) * Math.sqrt(collider.velx ** 2 + collider.vely ** 2);
                    // ball takes coll velocity in the normal direction
                    ball.velx += (collvelinnormaldir - ballvelinnormaldir) * Math.cos(collisionnormal);
                    ball.vely += (collvelinnormaldir - ballvelinnormaldir) * Math.sin(collisionnormal);
                    // coll takes ball velocity in the normal direction
                    collider.velx += (ballvelinnormaldir - collvelinnormaldir) * Math.cos(collisionnormal);
                    collider.vely += (ballvelinnormaldir - collvelinnormaldir) * Math.sin(collisionnormal);

                    // apply friction / dampening / whatever
                    ball.velx *= this.dampeningfactor;
                    ball.vely *= this.dampeningfactor;
                    collider.velx *= this.dampeningfactor;
                    collider.vely *= this.dampeningfactor;
                    ball.angularvelocity *= this.dampeningfactor;
                    collider.angularvelocity *= this.dampeningfactor;
                }
            }
        }
    },
    drawBalls(deltaTime) {
        
        // console.log(1 / deltaTime); // log frame rate for testing
        const updaterate = 4 / 1000; // like 250 fps or smth - cap just in case someone has their browser fps uncapped (me)
        if (deltaTime < updaterate) {
            return;
        }

        this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
        this.balls.forEach(ball => {
            this.ctx.save();
            // move to ball pos
            // -ball.y because I want upwards to be positive y direction
            this.ctx.translate(ball.x,this.canvas.height - ball.y);
            // rotation
            this.ctx.rotate(ball.rotation);
            // make ball shape
            this.ctx.beginPath();
            this.ctx.arc(0,0,this.ballradius,0,2*Math.PI);
            this.ctx.closePath();
            this.ctx.clip();
            // draw image
            this.ctx.drawImage(ball.img,-this.ballradius,-this.ballradius,this.ballradius*2,this.ballradius*2);
            // make border
            this.ctx.lineWidth = this.balloutline;
            this.ctx.strokeStyle = "";
            this.ctx.stroke();
            this.ctx.restore();
        });
    },
    updateBalls(currentTime) {

        if (this.lastTime == 0)
        {
            this.lastTime = currentTime;
        }

        // console.log(currentTime);

        const deltaTime = (currentTime - this.lastTime) / 1000; // time since last frame in seconds
        this.lastTime = currentTime;
        
        // first do physics calcs, apply gravity, update positions & rotations, handle collisions, dampen motion and collision effects if below a certain threshold
        this.physicsCalcs(deltaTime);

        // then draw - update canvas
        this.drawBalls(deltaTime);

        // run updates at browser refresh rate, this will re call update function right before next frame update
        requestAnimationFrame(this.updateBalls);
    },
    addRandomVel() {
        this.balls.forEach(ball => {
            ball.velx += (Math.random() - 0.5) * 1000;
            ball.vely += (Math.random() - 0.5) * 1000;
        });
    }

}

// horrible coding etiquette idc I want my audio player to play
let played = false;
let player = null;

function forcePlayAudio()
{
    /**@type {HTMLAudioElement} */
    const selectaudio = document.getElementById("selectaudio");
    selectaudio.volume = 0.2;
    if (selectaudio.paused) {
        selectaudio.play();
    } else {
        selectaudio.currentTime = 0;
    }


    if (played == false)
    {
        const slider = document.getElementById("audioslider");
        player.volume = slider.value/100;
        player.play();
        played = true;
    }
}

window.onload = function()
{
    /** @type {HTMLCanvasElement} */
    const canvas = document.getElementById("mycanvas");

    // canvas.onclick = function()
    // {
    //     MarblePlayground.addRandomVel();
    // };

    canvas.addEventListener("mousedown",MarblePlayground.grabBall.bind(MarblePlayground));
    canvas.addEventListener("mouseup",MarblePlayground.releaseBall.bind(MarblePlayground));
    canvas.addEventListener("mouseleave",MarblePlayground.releaseBall.bind(MarblePlayground));
    canvas.addEventListener("mousemove",MarblePlayground.updateMousePos.bind(MarblePlayground));

    /**@type {HTMLAudioElement} */
    player = document.getElementById("player");

    /**@type {HTMLInputElement} */
    const slider = document.getElementById("audioslider");
    slider.oninput = function ()
    {
        player.volume = slider.value/100;
    };
    
    const timeslider = document.getElementById("timeslider");
    timeslider.oninput = function()
    {
        MarblePlayground.timescale = 2 * timeslider.value / 100;
    };
    const timeresetbutton = document.getElementById("timeresetbutton");
    timeresetbutton.onclick = () => {
        MarblePlayground.timescale = 1;
        timeslider.value = 50;
    };
    const superspeedbutton = document.getElementById("superspeedbutton");
    superspeedbutton.onclick = () => {
        MarblePlayground.timescale = 5;
        timeslider.value = 100;
    };


    const dampslider = document.getElementById("dampslider");
    dampslider.oninput = () => {
        MarblePlayground.dampeningfactor = dampslider.value / 100;
    };
    const resetdampbutton = document.getElementById("resetdamp");
    resetdampbutton.onclick = () => {MarblePlayground.dampeningfactor = 0.99;dampslider.value = 99};

    const resetcanvasbutton = document.getElementById("resetcanvas");
    resetcanvasbutton.onclick = MarblePlayground.reset.bind(MarblePlayground);

    /**@type {HTMLInputElement} */
    const numballsinput = document.getElementById("ballsnum");
    numballsinput.oninput = () => {MarblePlayground.numballs = numballsinput.value}

    document.onclick = forcePlayAudio;

    function resizeCanvas()
    {
        const randommargin = 50;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        canvas.style.position = "absolute";
        canvas.style.left = 0;
    }

    resizeCanvas();

    window.addEventListener("resize",resizeCanvas);
    
    MarblePlayground.ctx = canvas.getContext("2d");
    MarblePlayground.canvas = canvas;

    MarblePlayground.init(); // initializes and begins the almighty marble loop


};