// 📖 Every Bible verse in the app, whole, in one place (30 Dec 2026, Joel: "The full scripture doesn't show ... Maybe we could just try to
// keep it to New King James Version."). Used by the board, the farm, the town and Rock World. Words checked against the NKJV text; only the
// line breaks of poetry are left out, a verse that stops mid-sentence ends with a full stop, and the outside speech marks are not shown.
// The publisher lets anyone use up to 500 verses without asking (harpercollinschristian.com/permissions); CREDIT must stay visible (Settings).
// A plain script, not a module, so both kinds of page can use it: import it for its side effect, then read globalThis.BIBLE.
globalThis.BIBLE = {
  CREDIT: 'Scripture taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used by permission. All rights reserved.',
  verses: {
    "Galatians 5:22-23": "But the fruit of the Spirit is love, joy, peace, longsuffering, kindness, goodness, faithfulness, gentleness, self-control. Against such there is no law.",
    "Philippians 2:14": "Do all things without complaining and disputing.",
    "John 15:5": "I am the vine, you are the branches. He who abides in Me, and I in him, bears much fruit; for without Me you can do nothing.",
    "1 Corinthians 3:13": "Each one’s work will become clear; for the Day will declare it, because it will be revealed by fire; and the fire will test each one’s work, of what sort it is.",
    "Matthew 28:19-20": "Go therefore and make disciples of all the nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, teaching them to observe all things that I have commanded you; and lo, I am with you always, even to the end of the age. Amen.",
    "2 Corinthians 3:18": "But we all, with unveiled face, beholding as in a mirror the glory of the Lord, are being transformed into the same image from glory to glory, just as by the Spirit of the Lord.",
    "Habakkuk 2:14": "For the earth will be filled with the knowledge of the glory of the Lord, as the waters cover the sea.",
    "1 Corinthians 10:31": "Therefore, whether you eat or drink, or whatever you do, do all to the glory of God.",
    "1 John 4:19": "We love Him because He first loved us.",
    "Nehemiah 8:10": "Then he said to them, “Go your way, eat the fat, drink the sweet, and send portions to those for whom nothing is prepared; for this day is holy to our Lord. Do not sorrow, for the joy of the Lord is your strength.”",
    "Matthew 5:9": "Blessed are the peacemakers, for they shall be called sons of God.",
    "1 Corinthians 13:4": "Love suffers long and is kind; love does not envy; love does not parade itself, is not puffed up.",
    "Ephesians 4:32": "And be kind to one another, tenderhearted, forgiving one another, even as God in Christ forgave you.",
    "Galatians 6:10": "Therefore, as we have opportunity, let us do good to all, especially to those who are of the household of faith.",
    "Lamentations 3:22-23": "Through the Lord’s mercies we are not consumed, because His compassions fail not. They are new every morning; great is Your faithfulness.",
    "Proverbs 15:1": "A soft answer turns away wrath, but a harsh word stirs up anger.",
    "2 Timothy 1:7": "For God has not given us a spirit of fear, but of power and of love and of a sound mind.",
    "Matthew 7:24": "Therefore whoever hears these sayings of Mine, and does them, I will liken him to a wise man who built his house on the rock.",
    "Colossians 3:20": "Children, obey your parents in all things, for this is well pleasing to the Lord.",
    "James 1:19": "So then, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath.",
    "1 Thessalonians 5:18": "In everything give thanks; for this is the will of God in Christ Jesus for you.",
    "Philippians 4:6": "Be anxious for nothing, but in everything by prayer and supplication, with thanksgiving, let your requests be made known to God.",
    "Proverbs 19:20": "Listen to counsel and receive instruction, that you may be wise in your latter days.",
    "Proverbs 1:8": "My son, hear the instruction of your father, and do not forsake the law of your mother.",
    "Psalm 141:3": "Set a guard, O Lord, over my mouth; keep watch over the door of my lips.",
    "Colossians 4:6": "Let your speech always be with grace, seasoned with salt, that you may know how you ought to answer each one.",
    "Ephesians 4:29": "Let no corrupt word proceed out of your mouth, but what is good for necessary edification, that it may impart grace to the hearers.",
    "Ephesians 6:2-3": "“Honor your father and mother,” which is the first commandment with promise: “that it may be well with you and you may live long on the earth.”",
    "Romans 12:10": "Be kindly affectionate to one another with brotherly love, in honor giving preference to one another.",
    "Matthew 7:12": "Therefore, whatever you want men to do to you, do also to them, for this is the Law and the Prophets.",
    "Romans 12:18": "If it is possible, as much as depends on you, live peaceably with all men.",
    "Psalm 119:60": "I made haste, and did not delay to keep Your commandments.",
    "Luke 2:51": "Then He went down with them and came to Nazareth, and was subject to them, but His mother kept all these things in her heart.",
    "Colossians 3:23": "And whatever you do, do it heartily, as to the Lord and not to men.",
    "Matthew 5:24": "Leave your gift there before the altar, and go your way. First be reconciled to your brother, and then come and offer your gift.",
    "1 Corinthians 3:12-13": "Now if anyone builds on this foundation with gold, silver, precious stones, wood, hay, straw, each one’s work will become clear; for the Day will declare it, because it will be revealed by fire; and the fire will test each one’s work, of what sort it is.",
    "Philippians 2:13": "For it is God who works in you both to will and to do for His good pleasure.",
    "Matthew 5:14": "You are the light of the world. A city that is set on a hill cannot be hidden.",
  },
  /** The whole verse. A missing one shows only where it is, and is caught by the tests. */
  text: (ref) => globalThis.BIBLE.verses[ref.replace('–', '-')] || '',
  /** “The whole verse.” Matthew 5:9 */
  quote: (ref) => { const t = globalThis.BIBLE.text(ref); return t ? (t.includes('“') ? `${t} ${ref}` : `“${t}” ${ref}`) : ref; },
};
