const FOODS = [
    { id: 'food1', label: 'Steak', assetKey: 'food1', weight: 3, buttonLabel: 'Steak + 3' },
    { id: 'food2', label: 'Bread', assetKey: 'food2', weight: 1, buttonLabel: 'Bread + 1' },
    { id: 'food3', label: 'Drumstick', assetKey: 'food3', weight: 2, buttonLabel: 'Drumstick + 2' }
];

const CUSTOMER_TEMPLATES = [
    {
        role: 'Villager',
        dialogue: 'Please weigh 3 lbs\nof food.',
        requestedWeight: 3
    },
    {
        role: 'Worker',
        dialogue: 'Please weigh 4 lbs\nof food.',
        requestedWeight: 4
    },
    {
        role: 'Old Villager',
        dialogue: 'Please weigh 5 lbs\nof food.',
        requestedWeight: 5
    },
    {
        role: 'Angry Villager',
        dialogue: 'Please weigh 6 lbs\nof food.',
        requestedWeight: 6
    },
    {
        role: 'Child',
        dialogue: 'Please weigh 4 lbs\nof food.',
        requestedWeight: 4
    }
];

const CUSTOMER_SPRITES = [
    {
        textureKey: 'customerCitizen1',
        voiceKey: 'thankYouFemale',
        upAnimationKey: 'customer-citizen1-up',
        downAnimationKey: 'customer-citizen1-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    },
    {
        textureKey: 'customerCitizen2',
        voiceKey: 'thankYouMale',
        upAnimationKey: 'customer-citizen2-up',
        downAnimationKey: 'customer-citizen2-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    },
    {
        textureKey: 'customerCitizen3',
        voiceKey: 'thankYouFemale',
        upAnimationKey: 'customer-citizen3-up',
        downAnimationKey: 'customer-citizen3-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    },
    {
        textureKey: 'customerCitizen4',
        voiceKey: 'thankYouMale',
        upAnimationKey: 'customer-citizen4-up',
        downAnimationKey: 'customer-citizen4-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    },
    {
        textureKey: 'customerCitizen5',
        voiceKey: 'thankYouFemale',
        upAnimationKey: 'customer-citizen5-up',
        downAnimationKey: 'customer-citizen5-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    },
    {
        textureKey: 'customerCitizen6',
        voiceKey: 'thankYouFemale',
        upAnimationKey: 'customer-citizen6-up',
        downAnimationKey: 'customer-citizen6-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    },
    {
        textureKey: 'customerCitizen7',
        voiceKey: 'thankYouMale',
        upAnimationKey: 'customer-citizen7-up',
        downAnimationKey: 'customer-citizen7-down',
        upIdleFrame: 18,
        downIdleFrame: 0
    }
];

const STARTING_FOOD_STOCK = 35;
const STARTING_CROWD_ANGER = 30;
const EXACT_ANGER_REDUCTION = 8;
const MIXED_RATION_ANGER_REDUCTION = 10;
const OVER_SERVE_ANGER_REDUCTION_LOW = 3;
const OVER_SERVE_ANGER_REDUCTION_MID = 8;
const OVER_SERVE_ANGER_REDUCTION_HIGH = 12;
const OVER_SERVE_ANGER_MID_THRESHOLD = 50;
const OVER_SERVE_ANGER_HIGH_THRESHOLD = 75;

class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
        this.currentCustomer = null;
        this.currentCustomerIndex = 0;
        this.foodStock = STARTING_FOOD_STOCK;
        this.crowdAnger = STARTING_CROWD_ANGER;
        this.foodButtons = null;
        this.requestText = null;
        this.trayItems = null;
        this.trayWeightText = null;
        this.feedbackBackground = null;
        this.feedbackText = null;
        this.actionButtons = null;
        this.stockText = null;
        this.progressText = null;
        this.angerText = null;
        this.startOverlay = null;
        this.endingOverlay = null;
        this.endingTitleText = null;
        this.endingBodyText = null;
        this.endingCreditText = null;
        this.playAgainButton = null;
        this.kitchenSound = null;
        this.popSound = null;
        this.thankYouMaleSound = null;
        this.thankYouFemaleSound = null;
        this.angryEndingSound = null;
        this.winEndingSound = null;
        this.upsetSound = null;
        this.customerRounds = [];
        this.selectedFoods = [];
        this.gameplayStarted = false;
        this.gameOver = false;
        this.isResolvingServe = false;
        this.verticalOffset = 46;
    }

    preload() {
        this.load.image('floor', 'assets/images/floor.jpg');
        this.load.image('brickHorizontal', 'assets/images/brick-horizontal.png');
        this.load.image('brickVertical', 'assets/images/brick-vertical.png');
        this.load.image('counter', 'assets/images/counter.png');
        this.load.image('roomBarrel', 'assets/images/objects/barrel.png');
        this.load.image('roomPlant', 'assets/images/objects/plant.png');
        this.load.image('roomFoodItems', 'assets/images/objects/fooditems.png');
        this.load.image('roomStool', 'assets/images/objects/stool.png');
        this.load.image('food1', 'assets/images/food/food1.png');
        this.load.image('food2', 'assets/images/food/food2.png');
        this.load.image('food3', 'assets/images/food/food3.png');
        this.load.audio('kitchenSound', 'assets/audio/kitchen-sound.ogg');
        this.load.audio('popSound', 'assets/audio/pop.mp3');
        this.load.audio('thankYouMale', 'assets/audio/thankyou-male.ogg');
        this.load.audio('thankYouFemale', 'assets/audio/thankyou-female.ogg');
        this.load.audio('angryEndingSound', 'assets/audio/angry.ogg');
        this.load.audio('winEndingSound', 'assets/audio/win.ogg');
        this.load.audio('upsetSound', 'assets/audio/upset.ogg');
        this.load.spritesheet('customerCitizen1', 'assets/images/customers/Citizen1_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('customerCitizen2', 'assets/images/customers/Citizen2_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('customerCitizen3', 'assets/images/customers/Citizen3_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('customerCitizen4', 'assets/images/customers/Citizen4_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('customerCitizen5', 'assets/images/customers/Citizen5_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('customerCitizen6', 'assets/images/customers/Citizen6_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('customerCitizen7', 'assets/images/customers/Citizen7_Walk.png', {
            frameWidth: 32,
            frameHeight: 32
        });
        this.load.spritesheet('host', 'assets/images/Animation_host.png', {
            frameWidth: 32,
            frameHeight: 32
        });
    }

    create() {
        this.currentCustomer = null;
        this.currentCustomerIndex = 0;
        this.foodStock = STARTING_FOOD_STOCK;
        this.crowdAnger = STARTING_CROWD_ANGER;
        this.selectedFoods = [];
        this.gameplayStarted = false;
        this.gameOver = false;
        this.isResolvingServe = false;
        this.customerRounds = this.createCustomerRounds();

        this.stopAllGameSounds();

        this.add.image(0, 0, 'floor')
            .setOrigin(0)
            .setDepth(0);

        this.addRoomBorders();
        this.addRoomProps();
        this.createCharacterAnimations();

        this.add.sprite((this.scale.width / 2) - 4, (this.scale.height / 2) + 15, 'host')
            .setDepth(3)
            .play('host-idle');

        this.add.image(this.scale.width / 2, this.scale.height / 2, 'counter')
            .setDepth(2);

        this.createRequestUI();
        this.createTrayUI();
        this.createHud();
        this.createFoodButtons();
        this.createActionButtons();
        this.createStartOverlay();
        this.createEndingOverlay();
        this.kitchenSound = this.sound.add('kitchenSound', { loop: true, volume: 0.45 });
        this.popSound = this.sound.add('popSound', { loop: false, volume: 1 });
        this.thankYouMaleSound = this.sound.add('thankYouMale', { loop: false, volume: 1 });
        this.thankYouFemaleSound = this.sound.add('thankYouFemale', { loop: false, volume: 1 });
        this.angryEndingSound = this.sound.add('angryEndingSound', { loop: false, volume: 0.7 });
        this.winEndingSound = this.sound.add('winEndingSound', { loop: false, volume: 0.7 });
        this.upsetSound = this.sound.add('upsetSound', { loop: false, volume: 0.8 });
    }

    addRoomProps() {
        this.add.image(95, 32 + this.verticalOffset, 'roomFoodItems')
            .setDepth(1);

        this.add.image(305, 32 + this.verticalOffset, 'roomFoodItems')
            .setDepth(1);

        this.add.image(25, 28 + this.verticalOffset, 'roomPlant')
            .setDepth(1);

        this.add.image(375, 28 + this.verticalOffset, 'roomPlant')
            .setDepth(1);

        this.add.image(25, 82 + this.verticalOffset, 'roomBarrel')
            .setDepth(1);

        this.add.image(375, 82 + this.verticalOffset, 'roomBarrel')
            .setDepth(1);

        this.add.image(60, 128 + this.verticalOffset, 'roomFoodItems')
            .setDepth(1);

        this.add.image(340, 128 + this.verticalOffset, 'roomFoodItems')
            .setDepth(1);

        this.add.image(73, 72 + this.verticalOffset, 'roomStool')
            .setDepth(1);

        this.add.image(95, 72 + this.verticalOffset, 'roomStool')
            .setDepth(1);

        this.add.image(117, 72 + this.verticalOffset, 'roomStool')
            .setDepth(1);

        this.add.image(283, 72 + this.verticalOffset, 'roomStool')
            .setDepth(1);

        this.add.image(305, 72 + this.verticalOffset, 'roomStool')
            .setDepth(1);

        this.add.image(327, 72 + this.verticalOffset, 'roomStool')
            .setDepth(1);
    }

    addRoomBorders() {
        this.add.tileSprite(0, 0, this.scale.width, 3, 'brickHorizontal')
            .setOrigin(0, 0)
            .setDepth(0.5);

        this.add.tileSprite(0, this.scale.height - 3, this.scale.width, 3, 'brickHorizontal')
            .setOrigin(0, 0)
            .setDepth(0.5);

        this.add.tileSprite(0, 0, 2, this.scale.height, 'brickVertical')
            .setOrigin(0, 0)
            .setDepth(0.5);

        this.add.tileSprite(this.scale.width - 2, 0, 2, this.scale.height, 'brickVertical')
            .setOrigin(0, 0)
            .setDepth(0.5);
    }

    createCharacterAnimations() {
        const animations = [
            { key: 'host-idle', texture: 'host', frames: { start: 0, end: 5 }, frameRate: 8 },
            { key: 'customer-citizen1-up', texture: 'customerCitizen1', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen1-down', texture: 'customerCitizen1', frames: { start: 0, end: 5 }, frameRate: 6 },
            { key: 'customer-citizen2-up', texture: 'customerCitizen2', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen2-down', texture: 'customerCitizen2', frames: { start: 0, end: 5 }, frameRate: 6 },
            { key: 'customer-citizen3-up', texture: 'customerCitizen3', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen3-down', texture: 'customerCitizen3', frames: { start: 0, end: 5 }, frameRate: 6 },
            { key: 'customer-citizen4-up', texture: 'customerCitizen4', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen4-down', texture: 'customerCitizen4', frames: { start: 0, end: 5 }, frameRate: 6 },
            { key: 'customer-citizen5-up', texture: 'customerCitizen5', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen5-down', texture: 'customerCitizen5', frames: { start: 0, end: 5 }, frameRate: 6 },
            { key: 'customer-citizen6-up', texture: 'customerCitizen6', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen6-down', texture: 'customerCitizen6', frames: { start: 0, end: 5 }, frameRate: 6 },
            { key: 'customer-citizen7-up', texture: 'customerCitizen7', frames: { start: 18, end: 23 }, frameRate: 6 },
            { key: 'customer-citizen7-down', texture: 'customerCitizen7', frames: { start: 0, end: 5 }, frameRate: 6 }
        ];

        animations.forEach((animation) => {
            if (!this.anims.exists(animation.key)) {
                this.anims.create({
                    key: animation.key,
                    frames: this.anims.generateFrameNumbers(animation.texture, animation.frames),
                    frameRate: animation.frameRate,
                    repeat: -1
                });
            }
        });
    }

    createFoodButtons() {
        const buttonPositions = [
            { x: 320, y: 143 + this.verticalOffset },
            { x: 320, y: 173 + this.verticalOffset },
            { x: 320, y: 203 + this.verticalOffset }
        ];

        this.foodButtons = this.add.container(0, 0).setDepth(5).setVisible(false);

        FOODS.forEach((food, index) => {
            const position = buttonPositions[index];
            const background = this.add.rectangle(position.x, position.y, 122, 26, 0x3f2a1d, 0.95)
                .setStrokeStyle(2, 0xc8a46a, 1);
            background.setInteractive({ useHandCursor: true });
            const icon = this.add.image(position.x - 46, position.y, food.assetKey)
                .setScale(0.03);
            const label = this.add.text(position.x - 32, position.y, food.buttonLabel, {
                fontFamily: 'Verdana',
                fontSize: '10px',
                fontStyle: 'bold',
                color: '#f3e7c5'
            })
                .setOrigin(0, 0.5)
                .setResolution(3)
                .setStroke('#3b2417', 2);

            background.on('pointerdown', () => {
                if (this.gameplayStarted) {
                    this.addFoodToTray(food);
                }
            });
            background.on('pointerover', () => {
                background.setFillStyle(0x5a3a24, 0.98);
            });
            background.on('pointerout', () => {
                background.setFillStyle(0x3f2a1d, 0.95);
            });

            this.foodButtons.add([background, icon, label]);
        });
    }

    createRequestUI() {
        const requestPanel = this.add.rectangle(76, 234, 122, 56, 0x3b2417, 0.88)
            .setStrokeStyle(2, 0xc8a46a, 1)
            .setDepth(5)
            .setVisible(false);
        const customerRole = this.add.text(76, 216, 'Villager', {
            fontFamily: 'Verdana',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setDepth(6)
            .setResolution(2)
            .setVisible(false);
        this.requestText = this.add.text(76, 238, 'Please weigh 3 lbs\nof food.', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            color: '#f3e7c5',
            align: 'center'
        })
            .setOrigin(0.5, 0.5)
            .setDepth(6)
            .setResolution(2)
            .setVisible(false);

        this.requestPanel = requestPanel;
        this.customerRoleText = customerRole;
    }

    createHud() {
        const hudY = 18;
        const panelStyle = { fillColor: 0x3b2417, fillAlpha: 0.88, strokeColor: 0xc8a46a, strokeAlpha: 1 };
        const textStyle = {
            fontFamily: 'Verdana',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        };

        this.add.rectangle(62, hudY, 94, 24, panelStyle.fillColor, panelStyle.fillAlpha)
            .setStrokeStyle(2, panelStyle.strokeColor, panelStyle.strokeAlpha)
            .setDepth(5);
        this.stockText = this.add.text(62, hudY, '', textStyle)
            .setOrigin(0.5, 0.5)
            .setDepth(6)
            .setResolution(2);

        this.add.rectangle(200, hudY, 112, 24, panelStyle.fillColor, panelStyle.fillAlpha)
            .setStrokeStyle(2, panelStyle.strokeColor, panelStyle.strokeAlpha)
            .setDepth(5);
        this.progressText = this.add.text(200, hudY, '', textStyle)
            .setOrigin(0.5, 0.5)
            .setDepth(6)
            .setResolution(2);

        this.add.rectangle(338, hudY, 94, 24, panelStyle.fillColor, panelStyle.fillAlpha)
            .setStrokeStyle(2, panelStyle.strokeColor, panelStyle.strokeAlpha)
            .setDepth(5);
        this.angerText = this.add.text(338, hudY, '', textStyle)
            .setOrigin(0.5, 0.5)
            .setDepth(6)
            .setResolution(2);

        this.updateHud();
    }

    createTrayUI() {
        this.trayDisplayX = 196;
        this.trayLabelY = 171;
        this.trayItemY = 173;

        this.add.text(this.trayDisplayX, this.trayLabelY, 'Serving Area', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setDepth(2.6)
            .setResolution(2);

        this.trayItems = this.add.container(0, 0).setDepth(2.7);
        this.trayWeightBackground = this.add.rectangle(200, 251, 96, 22, 0x3b2417, 0.88)
            .setStrokeStyle(2, 0xc8a46a, 1)
            .setDepth(5)
            .setVisible(false);
        this.trayWeightText = this.add.text(200, 251, 'Current: 0 lbs', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setDepth(5)
            .setResolution(2)
            .setVisible(false);

        this.feedbackBackground = this.add.rectangle(200, 113, 260, 36, 0x3b2417, 0.72)
            .setStrokeStyle(2, 0xc8a46a, 0.9)
            .setDepth(5)
            .setVisible(false);
        this.feedbackText = this.add.text(200, 113, 'SELECT FOOD, THEN SERVE THE RATION.', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#f3e7c5',
            align: 'center',
            lineSpacing: 4
        })
            .setOrigin(0.5, 0.5)
            .setDepth(6)
            .setResolution(2)
            .setVisible(false);
    }

    createActionButtons() {
        const buttons = [
            { label: 'Undo', x: 116, action: () => this.undoFood() },
            { label: 'Serve', x: 284, action: () => this.serveRation() }
        ];

        this.actionButtons = this.add.container(0, 0).setDepth(5).setVisible(false);

        buttons.forEach((button) => {
            const background = this.add.rectangle(button.x, 285, 70, 20, 0x3f2a1d, 0.95)
                .setStrokeStyle(2, 0xc8a46a, 1)
                .setInteractive({ useHandCursor: true });
            const label = this.add.text(button.x, 285, button.label, {
                fontFamily: 'Verdana',
                fontSize: '10px',
                fontStyle: 'bold',
                color: '#f3e7c5'
            })
                .setOrigin(0.5, 0.5)
                .setDepth(6)
                .setResolution(2);

            background.on('pointerdown', () => {
                if (this.gameplayStarted) {
                    button.action();
                }
            });
            background.on('pointerover', () => {
                background.setFillStyle(0x5a3a24, 0.98);
            });
            background.on('pointerout', () => {
                background.setFillStyle(0x3f2a1d, 0.95);
            });

            this.actionButtons.add([background, label]);
        });
    }

    createEndingOverlay() {
        this.endingOverlay = this.add.container(0, 0).setDepth(20).setVisible(false);

        const backdrop = this.add.rectangle(200, 150, 400, 300, 0x120c08, 0.76);
        const panel = this.add.rectangle(200, 150, 244, 172, 0x3b2417, 0.96)
            .setStrokeStyle(2, 0xc8a46a, 1);
        this.endingTitleText = this.add.text(200, 98, 'LINE SERVED', {
            fontFamily: 'Verdana',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2)
            .setStroke('#3b2417', 2);
        this.endingBodyText = this.add.text(200, 136, '', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            color: '#f3e7c5',
            lineSpacing: 6,
            align: 'center'
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2);

        const playAgainBackground = this.add.rectangle(200, 184, 112, 24, 0x5a3a24, 0.98)
            .setStrokeStyle(2, 0xc8a46a, 1)
            .setInteractive({ useHandCursor: true });
        const playAgainLabel = this.add.text(200, 184, 'PLAY AGAIN', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2);
        this.endingCreditText = this.add.text(200, 214, 'Faraz The Web Guy\nfarazthewebguy.com', {
            fontFamily: 'Verdana',
            fontSize: '9px',
            color: '#f3e7c5',
            align: 'center',
            lineSpacing: 3
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2)
            .setStroke('#2a1a12', 2);

        playAgainBackground.on('pointerover', () => {
            playAgainBackground.setFillStyle(0x74482b, 0.98);
        });
        playAgainBackground.on('pointerout', () => {
            playAgainBackground.setFillStyle(0x5a3a24, 0.98);
        });
        playAgainBackground.on('pointerdown', () => {
            this.stopAllGameSounds();
            this.scene.restart();
        });

        this.playAgainButton = playAgainBackground;
        this.endingOverlay.add([backdrop, panel, this.endingTitleText, this.endingBodyText, playAgainBackground, playAgainLabel, this.endingCreditText]);
    }

    createStartOverlay() {
        this.startOverlay = this.add.container(0, 0).setDepth(15).setVisible(true);

        const backdrop = this.add.rectangle(200, 150, 400, 300, 0x120c08, 0.72);
        const panel = this.add.rectangle(200, 150, 300, 220, 0x3b2417, 0.96)
            .setStrokeStyle(2, 0xc8a46a, 1);
        const title = this.add.text(200, 74, 'BALANCE HUNGER', {
            fontFamily: 'Verdana',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2)
            .setStroke('#3b2417', 2);
        const subtitle = this.add.text(200, 93, 'EVERY PORTION HAS A COST.', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            fontStyle: 'bold',
            color: '#d9c39a'
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2);
        const premise = this.add.text(200, 158, 'THE TOWN IS STARVING.\nYOU CONTROL THE RATION COUNTER.\nTHE STOCK CANNOT FEED EVERY REQUEST.\nCHOOSE WHO GETS LESS.\nBUT GIVE TOO LITTLE & THE CUSTOMER GETS ANGRY.\nGIVE TOO MUCH & THE STOCK RUNS DRY.', {
            fontFamily: 'Verdana',
            fontSize: '10px',
            color: '#f3e7c5',
            align: 'center',
            lineSpacing: 5
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2);
        const startBackground = this.add.rectangle(200, 233, 100, 26, 0x5a3a24, 0.98)
            .setStrokeStyle(2, 0xc8a46a, 1)
            .setInteractive({ useHandCursor: true });
        const startLabel = this.add.text(200, 233, 'START', {
            fontFamily: 'Verdana',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#f3e7c5'
        })
            .setOrigin(0.5, 0.5)
            .setResolution(2);

        startBackground.on('pointerover', () => {
            startBackground.setFillStyle(0x74482b, 0.98);
        });
        startBackground.on('pointerout', () => {
            startBackground.setFillStyle(0x5a3a24, 0.98);
        });
        startBackground.on('pointerdown', () => {
            if (!this.startOverlay.visible || this.currentCustomer || this.gameplayStarted || this.isResolvingServe) {
                return;
            }

            this.startOverlay.setVisible(false);
            startBackground.disableInteractive();
            this.startCustomerEntrance();
        });

        this.startOverlay.add([backdrop, panel, title, subtitle, premise, startBackground, startLabel]);
    }

    addFoodToTray(food) {
        this.selectedFoods.push(food);
        if (this.popSound) {
            this.popSound.play();
        }
        this.renderTrayItems();
        this.updateTrayWeightText();
        this.updateBalanceMeter();
    }

    undoFood() {
        if (this.selectedFoods.length === 0) {
            return;
        }

        this.selectedFoods.pop();
        this.renderTrayItems();
        this.updateTrayWeightText();
        this.updateBalanceMeter();
    }

    serveRation() {
        if (this.gameOver || this.isResolvingServe) {
            return;
        }

        this.isResolvingServe = true;

        const totalWeight = this.getTrayWeight();

        if (totalWeight <= 0) {
            this.isResolvingServe = false;
            this.showFeedback('Select food first.');
            return;
        }

        if (totalWeight > this.foodStock) {
            this.isResolvingServe = false;
            this.showFeedback('Not enough stock for that portion.');
            return;
        }

        const customer = this.getCurrentCustomerData();
        const difference = totalWeight - customer.requestedWeight;

        this.foodStock = Math.max(0, this.foodStock - totalWeight);

        if (difference < 0) {
            this.crowdAnger += Math.abs(difference) * 12;
            this.showFeedback('Too little. The customer gets angry.');
            if (this.upsetSound) {
                this.upsetSound.play();
            }
        } else if (difference === 0) {
            const mixedRation = this.isMixedRation();
            this.crowdAnger -= mixedRation ? MIXED_RATION_ANGER_REDUCTION : EXACT_ANGER_REDUCTION;
            this.showFeedback(mixedRation ? 'Fair mixed portion.' : 'Fair portion.');
            this.playCustomerThankYou(customer.voiceKey);
        } else {
            const angerBeforeServe = this.crowdAnger;
            const overServeResult = this.getOverServeResult(angerBeforeServe);
            this.crowdAnger -= overServeResult.angerReduction;
            this.showFeedback(overServeResult.feedback);
            this.playCustomerThankYou(customer.voiceKey);
        }

        this.crowdAnger = Phaser.Math.Clamp(this.crowdAnger, 0, 100);
        this.updateHud();

        const endState = this.getEndStateAfterServe();

        this.time.delayedCall(750, () => {
            if (endState) {
                this.showEnding(endState);
                return;
            }

            this.startCustomerExit();
        });
    }

    renderTrayItems() {
        this.trayItems.removeAll(true);

        const itemSpacing = 20;
        const startX = this.trayDisplayX - ((this.selectedFoods.length - 1) * itemSpacing / 2);

        this.selectedFoods.forEach((food, index) => {
            const icon = this.add.image(startX + (index * itemSpacing), this.trayItemY, food.assetKey)
                .setScale(0.024);
            this.trayItems.add(icon);
        });
    }

    updateTrayWeightText() {
        const totalWeight = this.getTrayWeight();
        this.trayWeightText.setText('Current: ' + totalWeight + ' lbs');
    }

    updateBalanceMeter() {
        if (!this.feedbackText || this.isResolvingServe) {
            return;
        }

        if (this.selectedFoods.length === 0) {
            return;
        }

        const customer = this.getCurrentCustomerData();
        const requestedWeight = customer ? customer.requestedWeight : 0;
        const currentWeight = this.getTrayWeight();
        const balance = this.getBalanceState(currentWeight, requestedWeight);

        this.feedbackText.setText(balance.stateLabel + '\n' + balance.hint.toUpperCase());
        this.feedbackText.setColor(balance.stateColor);
    }

    showInstructionFeedback() {
        if (!this.feedbackText) {
            return;
        }

        this.feedbackText.setText('SELECT FOOD, THEN SERVE THE RATION.');
        this.feedbackText.setColor('#f3e7c5');
    }

    getBalanceState(currentWeight, requestedWeight) {
        if (currentWeight < requestedWeight) {
            return {
                stateLabel: 'NOT ENOUGH FOOD',
                stateColor: '#c87878',
                hint: 'Add more to the ration.'
            };
        }

        if (currentWeight === requestedWeight) {
            return {
                stateLabel: 'ON TARGET',
                stateColor: '#8ec88e',
                hint: 'Perfect weight.'
            };
        }

        return {
            stateLabel: 'TOO MUCH FOOD',
            stateColor: '#d4a85a',
            hint: 'Are you sure?'
        };
    }

    isMixedRation() {
        const uniqueFoodIds = new Set(this.selectedFoods.map((food) => food.id));
        return uniqueFoodIds.size >= 2;
    }

    getOverServeResult(angerBeforeServe) {
        if (angerBeforeServe >= OVER_SERVE_ANGER_HIGH_THRESHOLD) {
            return {
                angerReduction: OVER_SERVE_ANGER_REDUCTION_HIGH,
                feedback: 'Generous portion. The line eases.'
            };
        }

        if (angerBeforeServe >= OVER_SERVE_ANGER_MID_THRESHOLD) {
            return {
                angerReduction: OVER_SERVE_ANGER_REDUCTION_MID,
                feedback: 'Generous portion. The line eases.'
            };
        }

        return {
            angerReduction: OVER_SERVE_ANGER_REDUCTION_LOW,
            feedback: 'Too much. The stock suffers.'
        };
    }

    getTrayWeight() {
        return this.selectedFoods.reduce((sum, food) => sum + food.weight, 0);
    }

    updateHud() {
        const totalCustomers = this.customerRounds.length;
        const displayCustomer = totalCustomers > 0
            ? Math.min(this.currentCustomerIndex + 1, totalCustomers)
            : 0;

        this.stockText.setText('STOCK: ' + this.foodStock + ' LBS');
        this.progressText.setText('CUSTOMER ' + displayCustomer + ' / ' + totalCustomers);
        this.angerText.setText('ANGER: ' + this.crowdAnger + '%');
    }

    getEndStateAfterServe() {
        const servedLastCustomer = this.currentCustomerIndex === this.customerRounds.length - 1;

        if (this.crowdAnger >= 100) {
            return 'anger';
        }

        if (this.foodStock <= 0 && !servedLastCustomer) {
            return 'stock';
        }

        if (servedLastCustomer) {
            return 'win';
        }

        return null;
    }

    createCustomerRounds() {
        const rounds = [];

        for (let index = 0; index < 10; index += 1) {
            const template = CUSTOMER_TEMPLATES[index % CUSTOMER_TEMPLATES.length];
            const sprite = Phaser.Utils.Array.GetRandom(CUSTOMER_SPRITES);

            rounds.push({
                role: template.role,
                dialogue: template.dialogue,
                requestedWeight: template.requestedWeight,
                textureKey: sprite.textureKey,
                voiceKey: sprite.voiceKey,
                upAnimationKey: sprite.upAnimationKey,
                downAnimationKey: sprite.downAnimationKey,
                upIdleFrame: sprite.upIdleFrame,
                downIdleFrame: sprite.downIdleFrame
            });
        }

        return rounds;
    }

    getCurrentCustomerData() {
        return this.customerRounds[this.currentCustomerIndex];
    }

    playCustomerThankYou(voiceKey) {
        if (voiceKey === 'thankYouMale' && this.thankYouMaleSound) {
            this.thankYouMaleSound.play();
            return;
        }

        if (voiceKey === 'thankYouFemale' && this.thankYouFemaleSound) {
            this.thankYouFemaleSound.play();
        }
    }

    stopServeResultSounds() {
        const sounds = [
            this.popSound,
            this.thankYouMaleSound,
            this.thankYouFemaleSound,
            this.upsetSound
        ];

        sounds.forEach((sound) => {
            if (sound && sound.isPlaying) {
                sound.stop();
            }
        });
    }

    stopAllGameSounds() {
        const sounds = [
            this.kitchenSound,
            this.popSound,
            this.thankYouMaleSound,
            this.thankYouFemaleSound,
            this.angryEndingSound,
            this.winEndingSound,
            this.upsetSound
        ];

        sounds.forEach((sound) => {
            if (sound && sound.isPlaying) {
                sound.stop();
            }
        });
    }

    playKitchenSound() {
        if (this.kitchenSound && !this.kitchenSound.isPlaying) {
            this.kitchenSound.play();
        }
    }

    stopKitchenSound() {
        if (this.kitchenSound && this.kitchenSound.isPlaying) {
            this.kitchenSound.stop();
        }
    }

    resetTray() {
        this.selectedFoods = [];
        this.renderTrayItems();
        this.updateTrayWeightText();
        this.updateBalanceMeter();
    }

    showFeedback(message) {
        this.feedbackText.setText(message.toUpperCase());
        this.feedbackText.setColor('#f3e7c5');
    }

    updateCustomerUI() {
        const customer = this.getCurrentCustomerData();
        this.customerRoleText.setText(customer.role);
        this.requestText.setText(customer.dialogue);
    }

    startNextCustomerEntrance() {
        const customer = this.getCurrentCustomerData();

        this.currentCustomer.setTexture(customer.textureKey);
        this.currentCustomer.play(customer.upAnimationKey);
        this.currentCustomer.setY(this.scale.height + 20);
        this.currentCustomer.setVisible(true);
        this.trayItems.setVisible(true);
        this.updateCustomerUI();
        this.resetTray();
        this.gameplayStarted = false;
        this.isResolvingServe = false;
        this.foodButtons.setVisible(false);
        this.actionButtons.setVisible(false);
        this.feedbackBackground.setVisible(false);
        this.feedbackText.setVisible(false);

        this.tweens.add({
            targets: this.currentCustomer,
            y: (this.scale.height / 2) + 40,
            duration: 900,
            ease: 'Linear',
            onComplete: () => {
                this.currentCustomer.stop();
                this.currentCustomer.setFrame(customer.upIdleFrame);
                this.startGameplay();
            }
        });
    }

    advanceCustomer() {
        this.currentCustomerIndex += 1;
        this.updateHud();

        if (this.currentCustomerIndex >= this.customerRounds.length) {
            return;
        }

        this.startNextCustomerEntrance();
    }

    startCustomerEntrance() {
        if (this.currentCustomer) {
            return;
        }

        const customer = this.getCurrentCustomerData();

        this.currentCustomer = this.add.sprite((this.scale.width / 2) - 5, this.scale.height + 20, customer.textureKey)
            .setDepth(4)
            .play(customer.upAnimationKey);

        this.tweens.add({
            targets: this.currentCustomer,
            y: (this.scale.height / 2) + 40,
            duration: 1200,
            ease: 'Linear',
            onComplete: () => {
                this.currentCustomer.stop();
                this.currentCustomer.setFrame(customer.upIdleFrame);
                this.startGameplay();
            }
        });
    }

    startCustomerExit() {
        const customer = this.getCurrentCustomerData();

        this.gameplayStarted = false;
        this.foodButtons.setVisible(false);
        this.actionButtons.setVisible(false);
        this.requestPanel.setVisible(false);
        this.customerRoleText.setVisible(false);
        this.requestText.setVisible(false);
        this.trayWeightBackground.setVisible(false);
        this.trayWeightText.setVisible(false);
        this.trayItems.setVisible(false);
        this.stopKitchenSound();
        this.currentCustomer.play(customer.downAnimationKey);

        this.tweens.add({
            targets: this.currentCustomer,
            y: this.scale.height + 20,
            duration: 1250,
            ease: 'Linear',
            onComplete: () => {
                this.currentCustomer.stop();
                this.currentCustomer.setFrame(customer.downIdleFrame);
                this.stopKitchenSound();
                this.stopServeResultSounds();
                this.currentCustomer.setVisible(false);
                this.feedbackBackground.setVisible(false);
                this.feedbackText.setVisible(false);
                this.isResolvingServe = false;
                this.advanceCustomer();
            }
        });
    }

    startGameplay() {
        this.updateCustomerUI();
        this.gameplayStarted = true;
        this.isResolvingServe = false;
        this.foodButtons.setVisible(true);
        this.actionButtons.setVisible(true);
        this.requestPanel.setVisible(true);
        this.customerRoleText.setVisible(true);
        this.requestText.setVisible(true);
        this.trayWeightBackground.setX(this.currentCustomer.x);
        this.trayWeightText.setX(this.currentCustomer.x);
        this.trayWeightBackground.setVisible(true);
        this.trayWeightText.setVisible(true);
        this.feedbackBackground.setVisible(true);
        this.feedbackText.setVisible(true);
        this.showInstructionFeedback();
        this.playKitchenSound();
        this.updateTrayWeightText();
    }

    showEnding(type) {
        this.gameOver = true;
        this.gameplayStarted = false;
        this.isResolvingServe = false;
        this.foodButtons.setVisible(false);
        this.actionButtons.setVisible(false);
        this.requestPanel.setVisible(false);
        this.customerRoleText.setVisible(false);
        this.requestText.setVisible(false);
        this.trayWeightBackground.setVisible(false);
        this.trayWeightText.setVisible(false);
        this.feedbackBackground.setVisible(false);
        this.feedbackText.setVisible(false);
        this.trayItems.setVisible(false);
        this.stopKitchenSound();
        this.stopServeResultSounds();
        if (this.currentCustomer) {
            this.currentCustomer.setVisible(false);
        }

        if (type === 'win') {
            this.endingTitleText.setText('LINE SERVED');
            this.endingBodyText.setText('THE LINE WAS SERVED.\nTHE HUNGER HELD FOR NOW.\nTHE TOWN WILL REMEMBER.');
        } else if (type === 'stock') {
            this.endingTitleText.setText('STOCK RUNS DRY');
            this.endingBodyText.setText('THE COUNTER IS EMPTY.\nTHE LINE IS NOT.');
        } else {
            this.endingTitleText.setText('ANGER RISES');
            this.endingBodyText.setText('YOU KEPT THE FOOD.\nBUT LOST THE TOWN.');
        }

        if (type === 'win' && this.winEndingSound) {
            this.winEndingSound.play();
        } else if (type !== 'win' && this.angryEndingSound) {
            this.angryEndingSound.play();
        }

        this.endingOverlay.setVisible(true);
    }
}

var config = {
    type: Phaser.AUTO,
    width: 400,
    height: 300,
    pixelArt: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [GameScene]
};

var game = new Phaser.Game(config);
window.game = game;













