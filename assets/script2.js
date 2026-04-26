(function() {
	'use strict';
	
	var gameState = {
		numSquares: 6,
		similarColorsCount: 3,
		colors: [],
		pickedColor: null,
		wrongAttempts: 0,
		maxWrongAttempts: 3,
		currentMode: "hard",
		pickerSize: 200,
		isCorrectMode: false,
		currentHue: 0,
		currentSaturation: 1,
		currentLightness: 0.5,
		currentPickerColor: { r: 128, g: 128, b: 128 },
		titleInterval: null,
		currentTitleHue: 0,
		titleTransitioning: false
	};
	
	var elements = {
		squares: null,
		rgbDisplay: null,
		statusMessage: null,
		titleBar: null,
		resetButton: null,
		modeButtons: null,
		sidebar: null,
		sidebarToggle: null,
		colorPickerCanvas: null,
		hueSliderCanvas: null,
		selectedColorPreview: null,
		selectedColorValue: null,
		pickerHexInput: null,
		customSettings: null,
		squareCountSlider: null,
		squareCountDisplay: null,
		similarCountSlider: null,
		similarCountDisplay: null,
		maxWrongSlider: null,
		maxWrongDisplay: null,
		pickerSizeSlider: null,
		pickerSizeDisplay: null,
		colorPickerArea: null,
		gameArea: null,
		container: null
	};
	
	function initElements() {
		elements.squares = document.querySelectorAll(".square");
		elements.rgbDisplay = document.getElementById("rgbDisplay");
		elements.statusMessage = document.getElementById("statusMessage");
		elements.titleBar = document.getElementById("titleBar");
		elements.resetButton = document.getElementById("reset");
		elements.modeButtons = document.querySelectorAll(".mode");
		elements.sidebar = document.getElementById("sidebar");
		elements.sidebarToggle = document.getElementById("sidebarToggle");
		elements.colorPickerCanvas = document.getElementById("colorPicker");
		elements.hueSliderCanvas = document.getElementById("hueSlider");
		elements.selectedColorPreview = document.getElementById("selectedColorPreview");
		elements.selectedColorValue = document.getElementById("selectedColorValue");
		elements.pickerHexInput = document.getElementById("pickerHexInput");
		elements.customSettings = document.getElementById("customSettings");
		elements.squareCountSlider = document.getElementById("squareCount");
		elements.squareCountDisplay = document.getElementById("squareCountDisplay");
		elements.similarCountSlider = document.getElementById("similarCount");
		elements.similarCountDisplay = document.getElementById("similarCountDisplay");
		elements.maxWrongSlider = document.getElementById("maxWrong");
		elements.maxWrongDisplay = document.getElementById("maxWrongDisplay");
		elements.pickerSizeSlider = document.getElementById("pickerSize");
		elements.pickerSizeDisplay = document.getElementById("pickerSizeDisplay");
		elements.colorPickerArea = document.getElementById("colorPickerArea");
		elements.gameArea = document.getElementById("gameArea");
		elements.container = document.getElementById("container");
	}
	
	function hslToRgb(h, s, l) {
		var r, g, b;
		if (s === 0) {
			r = g = b = l;
		} else {
			var hue2rgb = function(p, q, t) {
				if (t < 0) t += 1;
				if (t > 1) t -= 1;
				if (t < 1/6) return p + (q - p) * 6 * t;
				if (t < 1/2) return q;
				if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
				return p;
			};
			var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
			var p = 2 * l - q;
			r = hue2rgb(p, q, h + 1/3);
			g = hue2rgb(p, q, h);
			b = hue2rgb(p, q, h - 1/3);
		}
		return {
			r: Math.round(r * 255),
			g: Math.round(g * 255),
			b: Math.round(b * 255)
		};
	}
	
	function rgbToHsl(r, g, b) {
		r /= 255;
		g /= 255;
		b /= 255;
		var max = Math.max(r, g, b);
		var min = Math.min(r, g, b);
		var h, s, l = (max + min) / 2;
		if (max === min) {
			h = s = 0;
		} else {
			var d = max - min;
			s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
			switch (max) {
				case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
				case g: h = ((b - r) / d + 2) / 6; break;
				case b: h = ((r - g) / d + 4) / 6; break;
			}
		}
		return { h: h * 360, s: s, l: l };
	}
	
	function parseRgb(rgbString) {
		var match = rgbString.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
		if (match) {
			return {
				r: parseInt(match[1]),
				g: parseInt(match[2]),
				b: parseInt(match[3])
			};
		}
		return { r: 70, g: 130, b: 180 };
	}
	
	function rgbToHex(r, g, b) {
		return "#" + [r, g, b].map(function(x) {
			var hex = x.toString(16);
			return hex.length === 1 ? "0" + hex : hex;
		}).join("").toUpperCase();
	}
	
	function hexToRgb(hex) {
		hex = hex.replace("#", "");
		if (hex.length !== 6) return null;
		var r = parseInt(hex.substring(0, 2), 16);
		var g = parseInt(hex.substring(2, 4), 16);
		var b = parseInt(hex.substring(4, 6), 16);
		if (isNaN(r) || isNaN(g) || isNaN(b)) return null;
		if (r < 0 || r > 255 || g < 0 || g > 255 || b < 0 || b > 255) return null;
		return { r: r, g: g, b: b };
	}
	
	function calculateBrightness(r, g, b) {
		return (r * 299 + g * 587 + b * 114) / 1000;
	}
	
	function randomColorRgb() {
		return {
			r: Math.floor(Math.random() * 256),
			g: Math.floor(Math.random() * 256),
			b: Math.floor(Math.random() * 256)
		};
	}
	
	function randomColor() {
		var r = Math.floor(Math.random() * 256);
		var g = Math.floor(Math.random() * 256);
		var b = Math.floor(Math.random() * 256);
		return "rgb(" + r + ", " + g + ", " + b + ")";
	}
	
	function generateSimilarColor(baseRgb) {
		var maxVariance = 40;
		var minVariance = 10;
		var varianceR = Math.floor(Math.random() * (maxVariance - minVariance + 1)) + minVariance;
		var varianceG = Math.floor(Math.random() * (maxVariance - minVariance + 1)) + minVariance;
		var varianceB = Math.floor(Math.random() * (maxVariance - minVariance + 1)) + minVariance;
		varianceR *= (Math.random() > 0.5 ? 1 : -1);
		varianceG *= (Math.random() > 0.5 ? 1 : -1);
		varianceB *= (Math.random() > 0.5 ? 1 : -1);
		var newR = Math.max(0, Math.min(255, baseRgb.r + varianceR));
		var newG = Math.max(0, Math.min(255, baseRgb.g + varianceG));
		var newB = Math.max(0, Math.min(255, baseRgb.b + varianceB));
		return "rgb(" + newR + ", " + newG + ", " + newB + ")";
	}
	
	function shuffleArray(array) {
		var currentIndex = array.length;
		var randomIndex;
		while (currentIndex !== 0) {
			randomIndex = Math.floor(Math.random() * currentIndex);
			currentIndex--;
			[array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
		}
		return array;
	}
	
	function pickColor() {
		var random = Math.floor(Math.random() * gameState.colors.length);
		return gameState.colors[random];
	}
	
	function generateGameColors() {
		var arr = [];
		var targetColorRgb = randomColorRgb();
		var targetColorString = "rgb(" + targetColorRgb.r + ", " + targetColorRgb.g + ", " + targetColorRgb.b + ")";
		arr.push(targetColorString);
		for (var i = 0; i < gameState.similarColorsCount && i < gameState.numSquares - 1; i++) {
			var similarColor = generateSimilarColor(targetColorRgb);
			arr.push(similarColor);
		}
		for (var i = arr.length; i < gameState.numSquares; i++) {
			arr.push(randomColor());
		}
		return shuffleArray(arr);
	}
	
	function showStatus(message) {
		if (elements.statusMessage) {
			elements.statusMessage.textContent = message || "";
		}
	}
	
	function updatePickerDisplay(rgb) {
		gameState.currentPickerColor = rgb;
		var colorString = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
		var hexString = rgbToHex(rgb.r, rgb.g, rgb.b);
		
		if (elements.selectedColorPreview) {
			elements.selectedColorPreview.style.backgroundColor = colorString;
		}
		if (elements.selectedColorValue) {
			elements.selectedColorValue.textContent = colorString;
		}
		if (elements.pickerHexInput && document.activeElement !== elements.pickerHexInput) {
			elements.pickerHexInput.value = hexString;
		}
	}
	
	function updatePickerFromHex(hex) {
		var rgb = hexToRgb(hex);
		if (!rgb) return false;
		
		var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
		gameState.currentHue = hsl.h;
		gameState.currentSaturation = hsl.s;
		gameState.currentLightness = hsl.l;
		
		drawColorPicker();
		updatePickerDisplay(rgb);
		
		return true;
	}
	
	function drawColorPicker() {
		var canvas = elements.colorPickerCanvas;
		if (!canvas) return;
		
		var ctx = canvas.getContext("2d");
		var width = canvas.width;
		var height = canvas.height;
		
		for (var y = 0; y < height; y++) {
			var lightness = 1 - (y / height);
			for (var x = 0; x < width; x++) {
				var saturation = x / width;
				var rgb = hslToRgb(gameState.currentHue / 360, saturation, lightness);
				ctx.fillStyle = "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")";
				ctx.fillRect(x, y, 1, 1);
			}
		}
	}
	
	function drawHueSlider() {
		var canvas = elements.hueSliderCanvas;
		if (!canvas) return;
		
		var ctx = canvas.getContext("2d");
		var width = canvas.width;
		var height = canvas.height;
		
		var gradient = ctx.createLinearGradient(0, 0, 0, height);
		for (var i = 0; i <= 360; i += 30) {
			var rgb = hslToRgb(i / 360, 1, 0.5);
			gradient.addColorStop(i / 360, "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")");
		}
		
		ctx.fillStyle = gradient;
		ctx.fillRect(0, 0, width, height);
	}
	
	function updateAllBackgrounds(color) {
		var rgb = parseRgb(color);
		var brightness = calculateBrightness(rgb.r, rgb.g, rgb.b);
		
		elements.titleBar.style.backgroundColor = color;
		elements.colorPickerArea.style.backgroundColor = color;
		elements.sidebar.style.backgroundColor = color;
		document.body.style.backgroundColor = color;
		
		elements.titleBar.classList.remove("titleBar-light", "titleBar-dark");
		elements.sidebar.classList.remove("sidebar-light", "sidebar-dark");
		elements.colorPickerArea.classList.remove("colorPickerArea-light");
		
		if (brightness > 128) {
			elements.titleBar.classList.add("titleBar-light");
			elements.sidebar.classList.add("sidebar-light");
			elements.colorPickerArea.classList.add("colorPickerArea-light");
		} else {
			elements.titleBar.classList.add("titleBar-dark");
			elements.sidebar.classList.add("sidebar-dark");
		}
	}
	
	function resetBackgrounds() {
		elements.titleBar.classList.remove("titleBar-light", "titleBar-dark");
		elements.sidebar.classList.remove("sidebar-light", "sidebar-dark");
		elements.colorPickerArea.classList.remove("colorPickerArea-light");
		
		document.body.style.backgroundColor = "#1a1a1a";
		elements.titleBar.style.backgroundColor = "#4682b4";
		elements.colorPickerArea.style.backgroundColor = "#252525";
		elements.sidebar.style.backgroundColor = "#2d2d2d";
	}
	
	function changeColors(color) {
		for (var i = 0; i < elements.squares.length; i++) {
			if (!elements.squares[i].classList.contains("hidden")) {
				elements.squares[i].classList.remove("faded");
				elements.squares[i].style.backgroundColor = color;
			}
		}
	}
	
	function showAllColors() {
		for (var i = 0; i < elements.squares.length; i++) {
			if (!elements.squares[i].classList.contains("hidden")) {
				elements.squares[i].classList.remove("faded");
				if (gameState.colors[i]) {
					elements.squares[i].style.backgroundColor = gameState.colors[i];
				}
			}
		}
	}
	
	function handleCorrectColor(color) {
		showStatus("Correct!");
		elements.resetButton.textContent = "Play Again?";
		changeColors(color);
		gameState.isCorrectMode = true;
		updateAllBackgrounds(color);
	}
	
	function handleGameOver() {
		showStatus("Game Over!");
		showAllColors();
		
		setTimeout(function() {
			resetGame();
		}, 2000);
	}
	
	function setUpModeButtons() {
		for (var i = 0; i < elements.modeButtons.length; i++) {
			elements.modeButtons[i].addEventListener("click", function() {
				for (var j = 0; j < elements.modeButtons.length; j++) {
					elements.modeButtons[j].classList.remove("selected");
				}
				this.classList.add("selected");
				gameState.currentMode = this.dataset.mode;
				
				if (gameState.currentMode === "easy") {
					gameState.numSquares = 3;
					gameState.similarColorsCount = 2;
					elements.customSettings.style.display = "none";
				} else if (gameState.currentMode === "hard") {
					gameState.numSquares = 6;
					gameState.similarColorsCount = 3;
					elements.customSettings.style.display = "none";
				} else if (gameState.currentMode === "custom") {
					elements.customSettings.style.display = "block";
					gameState.numSquares = parseInt(elements.squareCountSlider.value);
					gameState.similarColorsCount = Math.min(parseInt(elements.similarCountSlider.value), gameState.numSquares - 1);
				}
				
				resetGame();
			});
		}
	}
	
	function setUpSquares() {
		elements.container.addEventListener("click", function(e) {
			if (gameState.isCorrectMode) return;
			
			var target = e.target;
			if (!target.classList.contains("square")) return;
			if (target.classList.contains("hidden")) return;
			if (target.classList.contains("faded")) return;
			
			var clickedColor = target.style.backgroundColor;
			
			if (clickedColor === gameState.pickedColor) {
				handleCorrectColor(clickedColor);
			} else {
				target.classList.add("faded");
				target.style.backgroundColor = "transparent";
				showStatus("Try Again");
				gameState.wrongAttempts++;
				
				if (gameState.wrongAttempts >= gameState.maxWrongAttempts) {
					handleGameOver();
				}
			}
		});
	}
	
	function setUpSidebar() {
		elements.sidebarToggle.addEventListener("click", function() {
			elements.sidebar.classList.toggle("collapsed");
		});
	}
	
	function setUpColorPicker() {
		elements.colorPickerCanvas.width = gameState.pickerSize;
		elements.colorPickerCanvas.height = gameState.pickerSize;
		elements.hueSliderCanvas.width = 28;
		elements.hueSliderCanvas.height = gameState.pickerSize;
		
		drawColorPicker();
		drawHueSlider();
		
		var isDraggingPicker = false;
		var isDraggingSlider = false;
		
		function handlePickerMove(e) {
			if (!isDraggingPicker) return;
			
			var rect = elements.colorPickerCanvas.getBoundingClientRect();
			var x = (e.clientX || e.pageX || (e.touches && e.touches[0].clientX)) - rect.left;
			var y = (e.clientY || e.pageY || (e.touches && e.touches[0].clientY)) - rect.top;
			
			x = Math.max(0, Math.min(gameState.pickerSize - 1, x));
			y = Math.max(0, Math.min(gameState.pickerSize - 1, y));
			
			gameState.currentSaturation = x / gameState.pickerSize;
			gameState.currentLightness = 1 - (y / gameState.pickerSize);
			
			var rgb = hslToRgb(gameState.currentHue / 360, gameState.currentSaturation, gameState.currentLightness);
			updatePickerDisplay(rgb);
		}
		
		function handleSliderMove(e) {
			if (!isDraggingSlider) return;
			
			var rect = elements.hueSliderCanvas.getBoundingClientRect();
			var y = (e.clientY || e.pageY || (e.touches && e.touches[0].clientY)) - rect.top;
			
			y = Math.max(0, Math.min(gameState.pickerSize - 1, y));
			
			gameState.currentHue = (1 - y / gameState.pickerSize) * 360;
			drawColorPicker();
			
			var rgb = hslToRgb(gameState.currentHue / 360, gameState.currentSaturation, gameState.currentLightness);
			updatePickerDisplay(rgb);
		}
		
		elements.colorPickerCanvas.addEventListener("mousedown", function(e) {
			isDraggingPicker = true;
			handlePickerMove(e);
		});
		
		elements.hueSliderCanvas.addEventListener("mousedown", function(e) {
			isDraggingSlider = true;
			handleSliderMove(e);
		});
		
		document.addEventListener("mousemove", function(e) {
			handlePickerMove(e);
			handleSliderMove(e);
		});
		
		document.addEventListener("mouseup", function() {
			isDraggingPicker = false;
			isDraggingSlider = false;
		});
		
		elements.colorPickerCanvas.addEventListener("touchstart", function(e) {
			e.preventDefault();
			isDraggingPicker = true;
			handlePickerMove(e);
		}, { passive: false });
		
		elements.hueSliderCanvas.addEventListener("touchstart", function(e) {
			e.preventDefault();
			isDraggingSlider = true;
			handleSliderMove(e);
		}, { passive: false });
		
		document.addEventListener("touchmove", function(e) {
			handlePickerMove(e);
			handleSliderMove(e);
		});
		
		document.addEventListener("touchend", function() {
			isDraggingPicker = false;
			isDraggingSlider = false;
		});
	}
	
	function setUpHexInput() {
		elements.pickerHexInput.addEventListener("change", function() {
			var hex = this.value.trim();
			if (!hex.startsWith("#")) {
				hex = "#" + hex;
			}
			
			var rgb = hexToRgb(hex);
			if (rgb) {
				updatePickerFromHex(hex);
				this.value = rgbToHex(rgb.r, rgb.g, rgb.b);
			} else {
				showStatus("Invalid HEX");
				setTimeout(function() {
					showStatus("");
				}, 1500);
			}
		});
		
		elements.pickerHexInput.addEventListener("keypress", function(e) {
			if (e.key === "Enter") {
				this.blur();
			}
		});
	}
	
	function setUpCustomControls() {
		elements.squareCountSlider.addEventListener("input", function() {
			elements.squareCountDisplay.textContent = this.value;
			if (gameState.currentMode === "custom") {
				gameState.numSquares = parseInt(this.value);
				gameState.similarColorsCount = Math.min(parseInt(elements.similarCountSlider.value), gameState.numSquares - 1);
				resetGame();
			}
		});
		
		elements.similarCountSlider.addEventListener("input", function() {
			elements.similarCountDisplay.textContent = this.value;
			if (gameState.currentMode === "custom") {
				gameState.similarColorsCount = Math.min(parseInt(this.value), gameState.numSquares - 1);
				resetGame();
			}
		});
		
		elements.maxWrongSlider.addEventListener("input", function() {
			elements.maxWrongDisplay.textContent = this.value;
			gameState.maxWrongAttempts = parseInt(this.value);
		});
		
		elements.pickerSizeSlider.addEventListener("input", function() {
			elements.pickerSizeDisplay.textContent = this.value;
			gameState.pickerSize = parseInt(this.value);
			elements.colorPickerCanvas.width = gameState.pickerSize;
			elements.colorPickerCanvas.height = gameState.pickerSize;
			elements.hueSliderCanvas.height = gameState.pickerSize;
			drawColorPicker();
			drawHueSlider();
		});
	}
	
	function setUpTitleAnimation() {
		gameState.titleInterval = setInterval(function() {
			animateTitleColor();
		}, 2000);
	}
	
	function animateTitleColor() {
		if (gameState.isCorrectMode) return;
		
		var targetHue = (gameState.currentTitleHue + 60) % 360;
		gameState.currentTitleHue = targetHue;
		
		var step = 0;
		var totalSteps = 20;
		
		var startColor = getComputedStyle(elements.titleBar).backgroundColor;
		var rgb = parseRgb(startColor);
		var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
		var startHue = hsl.h;
		var endHue = targetHue;
		
		var animationInterval = setInterval(function() {
			step++;
			var progress = step / totalSteps;
			
			var currentHueAnim = startHue + (endHue - startHue) * progress;
			var newRgb = hslToRgb(currentHueAnim / 360, 0.5, 0.45);
			var colorString = "rgb(" + newRgb.r + ", " + newRgb.g + ", " + newRgb.b + ")";
			elements.titleBar.style.backgroundColor = colorString;
			
			if (step >= totalSteps) {
				clearInterval(animationInterval);
			}
		}, 20);
	}
	
	function resetGame() {
		gameState.isCorrectMode = false;
		gameState.wrongAttempts = 0;
		
		resetBackgrounds();
		showStatus("");
		
		gameState.colors = generateGameColors();
		gameState.pickedColor = pickColor();
		
		var pickedRgb = parseRgb(gameState.pickedColor);
		elements.rgbDisplay.textContent = gameState.pickedColor;
		elements.resetButton.textContent = "New Colors";
		
		for (var i = 0; i < elements.squares.length; i++) {
			elements.squares[i].classList.remove("faded");
			if (gameState.colors[i]) {
				elements.squares[i].classList.remove("hidden");
				elements.squares[i].style.backgroundColor = gameState.colors[i];
			} else {
				elements.squares[i].classList.add("hidden");
			}
		}
		
		var defaultRgb = { r: 128, g: 128, b: 128 };
		updatePickerDisplay(defaultRgb);
		gameState.currentHue = 0;
		gameState.currentSaturation = 1;
		gameState.currentLightness = 0.5;
		drawColorPicker();
	}
	
	function init() {
		initElements();
		
		setUpModeButtons();
		setUpSquares();
		setUpSidebar();
		setUpColorPicker();
		setUpHexInput();
		setUpCustomControls();
		setUpTitleAnimation();
		
		elements.resetButton.addEventListener("click", function() {
			resetGame();
		});
		
		resetGame();
	}
	
	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", init);
	} else {
		init();
	}
})();
