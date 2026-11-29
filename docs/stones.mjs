export const STONE_TYPES = {"B1S":{"ordinal":21,"shape":20,"points":0,"target":true,"onBallHit":"Collect","jokerChoice":true,"factor":1},"B2S":{"ordinal":22,"shape":21,"points":0,"target":true,"onBallHit":"Collect","jokerChoice":true,"factor":2},"B3S":{"ordinal":23,"shape":22,"points":0,"target":true,"onBallHit":"Collect","jokerChoice":true,"factor":3},"B4S":{"ordinal":24,"shape":23,"points":0,"target":true,"onBallHit":"Collect","jokerChoice":true,"factor":4},"BBS":{"ordinal":4,"shape":14,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true},"DES":{"ordinal":20,"shape":27,"points":50,"target":true,"onBallHit":"Remove","jokerChoice":true,"destroyPaddle":true},"DFS":{"ordinal":36,"shape":35,"points":0,"destroyPaddle":true},"DOS":{"ordinal":28,"shape":19,"points":200,"target":true,"onBallHit":"Remove","jokerChoice":true,"arrowDirection":[0,1]},"EPS":{"ordinal":35,"shape":34,"points":200,"target":true,"onBallHit":"Remove"},"ETS":{"ordinal":27,"shape":26,"points":0,"target":true,"onBallHit":"Collect","jokerChoice":true},"EXS":{"ordinal":25,"shape":24,"points":0,"target":true,"onBallHit":"Remove","jokerChoice":true,"levelStep":1},"F1S":{"ordinal":6,"shape":7,"points":60,"onBallHit":"Weaken","next":"SIS","target":true,"jokerChoice":true},"F2S":{"ordinal":7,"shape":8,"points":70,"onBallHit":"Weaken","next":"F1S","target":true,"jokerChoice":true},"F3S":{"ordinal":8,"shape":9,"points":80,"onBallHit":"Weaken","next":"F2S","target":true,"jokerChoice":true},"F4S":{"ordinal":9,"shape":10,"points":90,"onBallHit":"Weaken","next":"F3S","target":true,"jokerChoice":true},"FAS":{"ordinal":44,"shape":43,"points":0,"arrowDirection":[-1,-1]},"FBS":{"ordinal":45,"shape":44,"points":0,"arrowDirection":[1,-1]},"FDS":{"ordinal":41,"shape":40,"points":0,"arrowDirection":[0,1]},"FLS":{"ordinal":43,"shape":42,"points":0,"arrowDirection":[-1,0]},"FRS":{"ordinal":42,"shape":41,"points":0,"arrowDirection":[1,0]},"FUS":{"ordinal":40,"shape":39,"points":0,"arrowDirection":[0,-1]},"FXS":{"ordinal":5,"shape":6,"points":0,"onBallHit":"Keep"},"G0S":{"ordinal":10,"shape":2,"points":10,"target":true,"onBallHit":"Remove","jokerChoice":true},"G1S":{"ordinal":11,"shape":3,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true},"G2S":{"ordinal":12,"shape":4,"points":150,"target":true,"onBallHit":"Remove","jokerChoice":true},"G3S":{"ordinal":13,"shape":5,"points":200,"target":true,"onBallHit":"Remove","jokerChoice":true},"GRS":{"ordinal":37,"shape":36,"points":200,"target":true,"onBallHit":"Remove"},"I0S":{"ordinal":16,"shape":15,"points":10,"target":true,"onBallHit":"Remove","jokerChoice":true},"I1S":{"ordinal":17,"shape":16,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true},"I2S":{"ordinal":18,"shape":17,"points":150,"target":true,"onBallHit":"Remove","jokerChoice":true},"I3S":{"ordinal":19,"shape":18,"points":300,"target":true,"onBallHit":"Remove","jokerChoice":true},"JOS":{"ordinal":15,"shape":1,"points":50,"target":true,"jokerChoice":true,"onBallHit":"Change"},"LAS":{"ordinal":47,"shape":0,"points":0},"LES":{"ordinal":30,"shape":29,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true,"arrowDirection":[-1,0]},"LMS":{"ordinal":34,"shape":33,"points":300,"levelStep":-1,"onBallHit":"Remove"},"LUS":{"ordinal":32,"shape":31,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true,"arrowDirection":[-1,-1]},"MAS":{"ordinal":38,"shape":37,"points":100,"target":true,"onBallHit":"Remove"},"MBS":{"ordinal":3,"shape":13,"points":150,"target":true,"onBallHit":"Remove","jokerChoice":true},"NBS":{"ordinal":2,"shape":12,"points":200,"target":true,"onBallHit":"Remove","jokerChoice":true},"NOS":{"ordinal":0,"shape":0,"points":0},"QUS":{"ordinal":26,"shape":25,"points":0},"RIS":{"ordinal":31,"shape":30,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true,"arrowDirection":[1,0]},"ROS":{"ordinal":46,"shape":45,"points":300,"target":true,"onBallHit":"Remove"},"RUS":{"ordinal":33,"shape":32,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true,"arrowDirection":[1,-1]},"SIS":{"ordinal":1,"shape":0,"points":50,"onBallHit":"Remove","target":true,"jokerChoice":true},"STS":{"ordinal":14,"shape":11,"points":100,"target":true,"jokerChoice":true,"onPaddleHit":"Remove"},"TUS":{"ordinal":39,"shape":38,"points":100,"target":true,"onBallHit":"Remove"},"UPS":{"ordinal":29,"shape":28,"points":100,"target":true,"onBallHit":"Remove","jokerChoice":true,"arrowDirection":[0,-1]}};
export const STONE_BY_NUMBER = Object.values(STONE_TYPES).sort((a,b) => a.ordinal-b.ordinal);
export class Stone {
    constructor(_ordinal, _x, _y) {
        this.spec = STONE_BY_NUMBER[_ordinal];
        this.active = true;
        this.x = 24 + 40 * _x;
        this.y = 16 + 28 * _y;
    }
    Collect(_bonus) {
        this.active = false;
        return 0;
    }
    Change(_bonus) {
        const choices = STONE_BY_NUMBER.filter(spec => spec.jokerChoice);
        this.spec = choices[Math.floor(Math.random() * choices.length)];
        return this.spec.points * _bonus;
    }
    Remove(_bonus) {
        this.active = false;
        return this.spec.points * _bonus;
    }
    Keep(_bonus) {
        return 0;
    }
    Weaken(_bonus) {
        this.spec = STONE_TYPES[this.spec.next];
        return this.spec.points * _bonus;
    }
}
