// 動物字母對應資料 - 包含多種動物選項
const animalVariants = {
    'A': [
        { emoji: '🐘', name: '大象', englishName: 'Elephant', sound: 'trumpet', encouragement: '哇！大象來了！' },
        { emoji: '🐊', name: '鱷魚', englishName: 'Alligator', sound: 'snap', encouragement: '張大嘴鱷魚！' },
        { emoji: '🐜', name: '螞蟻', englishName: 'Ant', sound: 'tiny', encouragement: '勤勞小螞蟻！' },
        { emoji: '🦆', name: '鴨子', englishName: 'Duck', sound: 'quack', encouragement: '游泳小鴨鴨！' }
    ],
    'B': [
        { emoji: '🐻', name: '熊熊', englishName: 'Bear', sound: 'roar', encouragement: '可愛的熊熊！' },
        { emoji: '🐝', name: '小蜜蜂', englishName: 'Bee', sound: 'buzz', encouragement: '嗡嗡小蜜蜂！' },
        { emoji: '🦇', name: '蝙蝠', englishName: 'Bat', sound: 'flutter', encouragement: '飛翔小蝙蝠！' },
        { emoji: '🦬', name: '野牛', englishName: 'Buffalo', sound: 'moo', encouragement: '壯壯野牛！' }
    ],
    'C': [
        { emoji: '🐱', name: '小貓', englishName: 'Cat', sound: 'meow', encouragement: '喵喵小貓咪！' },
        { emoji: '🐄', name: '乳牛', englishName: 'Cow', sound: 'moo', encouragement: '哞哞乳牛！' },
        { emoji: '🦀', name: '螃蟹', englishName: 'Crab', sound: 'click', encouragement: '橫行小螃蟹！' },
        { emoji: '🐔', name: '小雞', englishName: 'Chicken', sound: 'cluck', encouragement: '咯咯小雞！' }
    ],
    'D': [
        { emoji: '🐶', name: '小狗', englishName: 'Dog', sound: 'bark', encouragement: '汪汪小狗狗！' },
        { emoji: '🦆', name: '鴨子', englishName: 'Duck', sound: 'quack', encouragement: '呱呱鴨鴨！' },
        { emoji: '🐬', name: '海豚', englishName: 'Dolphin', sound: 'click', encouragement: '聰明海豚！' },
        { emoji: '🦌', name: '小鹿', englishName: 'Deer', sound: 'gentle', encouragement: '溫柔小鹿！' }
    ],
    'E': [
        { emoji: '🐘', name: '大象', englishName: 'Elephant', sound: 'trumpet', encouragement: '哇！大象來了！' },
        { emoji: '🦅', name: '老鷹', englishName: 'Eagle', sound: 'screech', encouragement: '飛翔老鷹！' },
        { emoji: '🦔', name: '刺蝟', englishName: 'Echidna', sound: 'sniff', encouragement: '刺刺小刺蝟！' }
    ],
    'F': [
        { emoji: '🐸', name: '青蛙', englishName: 'Frog', sound: 'ribbit', encouragement: '呱呱青蛙！' },
        { emoji: '🦊', name: '狐狸', englishName: 'Fox', sound: 'yip', encouragement: '聰明小狐狸！' },
        { emoji: '🐟', name: '魚兒', englishName: 'Fish', sound: 'bubble', encouragement: '游泳小魚兒！' },
        { emoji: '🪰', name: '蒼蠅', englishName: 'Fly', sound: 'buzz', encouragement: '嗡嗡小蒼蠅！' }
    ],
    'G': [
        { emoji: '🦒', name: '長頸鹿', englishName: 'Giraffe', sound: 'gentle', encouragement: '高高長頸鹿！' },
        { emoji: '🐐', name: '山羊', englishName: 'Goat', sound: 'bleat', encouragement: '咩咩小山羊！' },
        { emoji: '🦆', name: '鵝', englishName: 'Goose', sound: 'honk', encouragement: '叫聲響亮的鵝！' }
    ],
    'H': [
        { emoji: '🐹', name: '倉鼠', englishName: 'Hamster', sound: 'squeak', encouragement: '小小倉鼠！' },
        { emoji: '🐴', name: '馬兒', englishName: 'Horse', sound: 'neigh', encouragement: '奔跑小馬兒！' },
        { emoji: '🦔', name: '刺蝟', englishName: 'Hedgehog', sound: 'sniff', encouragement: '刺刺小刺蝟！' },
        { emoji: '🐥', name: '小雞', englishName: 'Hen', sound: 'peep', encouragement: '嘰嘰小雞！' }
    ],
    'I': [
        { emoji: '🦔', name: '刺蝟', englishName: 'Iguana', sound: 'sniff', encouragement: '刺刺小刺蝟！' },
        { emoji: '🐛', name: '毛蟲', englishName: 'Insect', sound: 'crawl', encouragement: '爬爬小毛蟲！' }
    ],
    'J': [
        { emoji: '🐆', name: '美洲豹', englishName: 'Jaguar', sound: 'growl', encouragement: '斑點美洲豹！' },
        { emoji: '🪼', name: '水母', englishName: 'Jellyfish', sound: 'float', encouragement: '漂浮水母！' }
    ],
    'K': [
        { emoji: '🦘', name: '袋鼠', englishName: 'Kangaroo', sound: 'thump', encouragement: '跳跳袋鼠！' },
        { emoji: '🐨', name: '無尾熊', englishName: 'Koala', sound: 'soft', encouragement: '懶懶無尾熊！' },
        { emoji: '🪁', name: '風箏魚', englishName: 'Kite Fish', sound: 'splash', encouragement: '飛翔風箏魚！' }
    ],
    'L': [
        { emoji: '🦁', name: '獅子', englishName: 'Lion', sound: 'roar', encouragement: '威風獅子王！' },
        { emoji: '🐞', name: '瓢蟲', englishName: 'Ladybug', sound: 'flutter', encouragement: '可愛小瓢蟲！' },
        { emoji: '🦎', name: '蜥蜴', englishName: 'Lizard', sound: 'scurry', encouragement: '快跑小蜥蜴！' },
        { emoji: '🐑', name: '小羊', englishName: 'Lamb', sound: 'bleat', encouragement: '咩咩小綿羊！' }
    ],
    'M': [
        { emoji: '🐭', name: '小老鼠', englishName: 'Mouse', sound: 'squeak', encouragement: '吱吱小老鼠！' },
        { emoji: '🐒', name: '猴子', englishName: 'Monkey', sound: 'chatter', encouragement: '頑皮小猴子！' },
        { emoji: '🐄', name: '乳牛', englishName: 'Cow', sound: 'moo', encouragement: '哞哞乳牛！' },
        { emoji: '🦣', name: '長毛象', englishName: 'Mammoth', sound: 'trumpet', encouragement: '古老長毛象！' }
    ],
    'N': [
        { emoji: '🦏', name: '犀牛', englishName: 'Rhinoceros', sound: 'snort', encouragement: '大大犀牛！' },
        { emoji: '🐙', name: '章魚', englishName: 'Octopus', sound: 'splash', encouragement: '八隻腳章魚！' }
    ],
    'O': [
        { emoji: '🐙', name: '章魚', englishName: 'Octopus', sound: 'splash', encouragement: '章魚八爪爪！' },
        { emoji: '🦉', name: '貓頭鷹', englishName: 'Owl', sound: 'hoot', encouragement: '智慧貓頭鷹！' },
        { emoji: '🐂', name: '公牛', englishName: 'Ox', sound: 'snort', encouragement: '強壯公牛！' },
        { emoji: '🦦', name: '水獺', englishName: 'Otter', sound: 'chirp', encouragement: '游泳小水獺！' }
    ],
    'P': [
        { emoji: '🐧', name: '企鵝', englishName: 'Penguin', sound: 'chirp', encouragement: '搖搖企鵝！' },
        { emoji: '🐷', name: '小豬', englishName: 'Pig', sound: 'oink', encouragement: '粉紅小豬豬！' },
        { emoji: '🐼', name: '熊貓', englishName: 'Panda', sound: 'soft', encouragement: '黑白熊貓！' },
        { emoji: '🦚', name: '孔雀', englishName: 'Peacock', sound: 'call', encouragement: '美麗孔雀！' }
    ],
    'Q': [
        { emoji: '🦆', name: '鴨子', englishName: 'Quail', sound: 'quack', encouragement: '呱呱鴨鴨！' },
        { emoji: '👑', name: '女王蜂', englishName: 'Queen Bee', sound: 'buzz', encouragement: '女王小蜜蜂！' }
    ],
    'R': [
        { emoji: '🐰', name: '兔子', englishName: 'Rabbit', sound: 'hop', encouragement: '蹦蹦小兔子！' },
        { emoji: '🐀', name: '老鼠', englishName: 'Rat', sound: 'squeak', encouragement: '機靈小老鼠！' },
        { emoji: '🦏', name: '犀牛', englishName: 'Rhinoceros', sound: 'snort', encouragement: '大大犀牛！' },
        { emoji: '🐓', name: '公雞', englishName: 'Rooster', sound: 'crow', encouragement: '喔喔叫公雞！' }
    ],
    'S': [
        { emoji: '🐍', name: '蛇蛇', englishName: 'Snake', sound: 'hiss', encouragement: '滑滑小蛇蛇！' },
        { emoji: '🐑', name: '綿羊', englishName: 'Sheep', sound: 'bleat', encouragement: '咩咩小綿羊！' },
        { emoji: '🦈', name: '鯊魚', englishName: 'Shark', sound: 'splash', encouragement: '游泳大鯊魚！' },
        { emoji: '🕷️', name: '蜘蛛', englishName: 'Spider', sound: 'scurry', encouragement: '織網小蜘蛛！' }
    ],
    'T': [
        { emoji: '🐯', name: '老虎', englishName: 'Tiger', sound: 'roar', encouragement: '威猛小老虎！' },
        { emoji: '🐢', name: '烏龜', englishName: 'Turtle', sound: 'slow', encouragement: '慢慢小烏龜！' },
        { emoji: '🦃', name: '火雞', englishName: 'Turkey', sound: 'gobble', encouragement: '咯咯火雞！' },
        { emoji: '🐅', name: '老虎', englishName: 'Tiger', sound: 'roar', encouragement: '條紋小老虎！' }
    ],
    'U': [
        { emoji: '🦄', name: '獨角獸', englishName: 'Unicorn', sound: 'magic', encouragement: '神奇獨角獸！' },
        { emoji: '☂️', name: '雨傘鳥', englishName: 'Umbrella Bird', sound: 'chirp', encouragement: '撐傘小鳥！' }
    ],
    'V': [
        { emoji: '🦊', name: '狐狸', englishName: 'Fox', sound: 'yip', encouragement: '聰明小狐狸！' },
        { emoji: '🐍', name: '毒蛇', englishName: 'Viper', sound: 'hiss', encouragement: '小心毒蛇！' },
        { emoji: '🦅', name: '禿鷹', englishName: 'Vulture', sound: 'screech', encouragement: '飛翔禿鷹！' }
    ],
    'W': [
        { emoji: '🐺', name: '狼', englishName: 'Wolf', sound: 'howl', encouragement: '嗷嗷小狼！' },
        { emoji: '🐋', name: '鯨魚', englishName: 'Whale', sound: 'song', encouragement: '巨大鯨魚！' },
        { emoji: '🪱', name: '蚯蚓', englishName: 'Worm', sound: 'wiggle', encouragement: '鑽土小蚯蚓！' },
        { emoji: '🦅', name: '老鷹', englishName: 'Eagle', sound: 'screech', encouragement: '展翅老鷹！' }
    ],
    'X': [
        { emoji: '🦕', name: '恐龍', englishName: 'T-Rex', sound: 'roar', encouragement: '超大恐龍！' },
        { emoji: '🩂', name: 'X射線魚', englishName: 'X-ray Fish', sound: 'bubble', encouragement: '透明小魚！' }
    ],
    'Y': [
        { emoji: '🐂', name: '牦牛', englishName: 'Yak', sound: 'moo', encouragement: '毛茸茸牦牛！' },
        { emoji: '🦓', name: '斑馬', englishName: 'Zebra', sound: 'neigh', encouragement: '條紋斑馬！' }
    ],
    'Z': [
        { emoji: '🦓', name: '斑馬', englishName: 'Zebra', sound: 'neigh', encouragement: '黑白斑馬！' },
        { emoji: '🪲', name: '甲蟲', englishName: 'Beetle', sound: 'buzz', encouragement: '閃亮甲蟲！' }
    ]
};

// 獲取當前字母的動物（隨機選擇）
function getAnimalForLetter(letter) {
    const animals = animalVariants[letter.toUpperCase()];
    if (!animals || animals.length === 0) {
        return null;
    }
    return animals[Math.floor(Math.random() * animals.length)];
}

// 傳統單一動物對應（向後相容）
const animalData = {};
Object.keys(animalVariants).forEach(letter => {
    animalData[letter] = animalVariants[letter][0]; // 預設使用第一個動物
});

// 額外的鼓勵話語陣列
const encouragements = [
    '你好棒！',
    '太厲害了！',
    '做得很好！',
    '繼續加油！',
    '你是小天才！',
    '真是太棒了！',
    '你學會了！',
    '超級棒！',
    '你好聰明！',
    'Amazing！'
];

// 獲取隨機鼓勵話語
function getRandomEncouragement() {
    return encouragements[Math.floor(Math.random() * encouragements.length)];
}