String.prototype.pxWidth = function (font) {
	let canvas = String.prototype.pxWidth.canvas ||
		(String.prototype.pxWidth.canvas = document.createElement("canvas")),
		context = canvas.getContext("2d");
	font && (context.font = font);
	let metrics = context.measureText(this);
	return metrics.width;
}

function isNumber(str) {
	return !isNaN(parseInt(str));
}

function getPureStr(str) {
	let spices = str.split('^');
	let res = spices[0];
	for (let i = 1; i < spices.length; i++) {
		let tmp = spices[i];
		if (isNumber(tmp.charAt(0))) {
			let rm = parseInt(tmp).toString();
			tmp = tmp.substring(rm.length);
		}
		else {
			tmp = '^' + tmp;
		}
		res += tmp;
	}
	return res;
}

function loadingPage() {
	let heart_div = $('.heart');
	let heart_parent = heart_div.parent();
	let page_width = heart_parent.width();
	let page_height = heart_parent.height();
	let heart_width = heart_div.width();
	let heart_height = heart_div.height();
	heart_div.css('top', (page_height - heart_height) / 2);
	heart_div.css('left', (page_width - heart_width) / 2);
}

let flipForm = $('#contact > form.flip')[0];
flipForm.style.transition = 'none';
flipForm.style.webkitTransition = 'none';

let flipAngle = null;
let currentAngle = null;
let flipRaf = 0;

function flipEase(t) {
	// CSS default ease: cubic-bezier(0.25, 0.1, 0.25, 1)
	const x1 = 0.25, y1 = 0.1, x2 = 0.25, y2 = 1;
	let u = t;
	for (let i = 0; i < 6; i++) {
		const p = u;
		const cx = 3 * (1 - p) * (1 - p) * p * x1 + 3 * (1 - p) * p * p * x2 + p * p * p;
		const dx = 3 * (1 - p) * (1 - p) * x1 + 6 * (1 - p) * p * (x2 - x1) + 3 * p * p * (1 - x2);
		if (Math.abs(cx - t) < 1e-4) break;
		u -= (cx - t) / dx;
	}
	return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

function readFlipDeg() {
	try {
		const s = getComputedStyle(flipForm).transform;
		if (!s || s === 'none') return 0;
		const m = new DOMMatrixReadOnly(s);
		return Math.atan2(-m.m13, m.m11) * 180 / Math.PI;
	} catch (err) {
		return (location.hash === '#contact') ? 0 : 180;
	}
}

function flipEnvelope() {
	if (flipAngle === null) {
		let deg = readFlipDeg();
		flipAngle = Math.round((((deg % 360) + 360) % 360) / 180) * 180 % 360;
		currentAngle = flipAngle;
	}
	cancelAnimationFrame(flipRaf);
	const from = currentAngle;
	flipAngle += 180;
	const to = flipAngle;
	const duration = 700;
	const start = performance.now();

	function frame(now) {
		let p = (now - start) / duration;
		p = p >= 1 ? 1 : flipEase(p);
		currentAngle = from + (to - from) * p;
		flipForm.style.transform = 'rotateY(' + currentAngle + 'deg)';
		if (p < 1) {
			flipRaf = requestAnimationFrame(frame);
		} else if (flipAngle >= 360) {
			flipAngle %= 360;
			currentAngle = flipAngle;
			flipForm.style.transform = 'rotateY(' + flipAngle + 'deg)';
		}
	}
	flipRaf = requestAnimationFrame(frame);
}

function goHash(hash) {
	if (location.hash !== hash) {
		location.hash = hash;
	}
}

$("#stamp").click(function (e) {
	e.preventDefault();
	flipEnvelope();
	goHash('');
});

$("#flipback").click(function (e) {
	e.preventDefault();
	flipEnvelope();
	goHash('#contact');
});

$("#open").click(function (e) {
	e.preventDefault();
	goHash('#content');
	if (!envelope_opened) {
		$('#wax-half').css('display', "block");
		new Typed('.letter', {
			strings: [
				"^1000",
				content.salutation + "<br><br>" +
				content.body + "<br><br><p style='float:right; display:block; width:" +
				content.sign + "px;'>^1000" + content.signature + "</p>"
			],
			typeSpeed: 100,
			backSpeed: 50
		});
		$('#open').find("span").eq(0).css('background-position', "0 -150px");
		envelope_opened = true;
		let player = document.getElementById('music');
		if (player.paused) {
			player.play();
			$('#music_btn').css("display", "block");
		}
	}
});

$("#close").click(function (e) {
	e.preventDefault();
	goHash('');
});

$("#wax-half").click(function (e) {
	e.preventDefault();
	goHash('');
});