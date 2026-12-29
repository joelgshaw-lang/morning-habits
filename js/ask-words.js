// Words for "How do you spell…?" (js/ask-spell.js). Words here have a recording in the Heart voice at audio/ask/w-<word>.mp3
// (tools/voice/ask.py makes them). Any other word is said in the iPad's voice.
import { STARTER } from './spelling-words.js';

// Words that sound the same. She picks by the meaning, so the spelling is not given away.
export const HOMOPHONES = [
  [['there', 'over in that place'], ['their', 'belongs to them'], ["they're", 'they are']],
  [['to', 'going to the park'], ['too', 'also, or too much'], ['two', 'the number 2']],
  [['your', 'belongs to you'], ["you're", 'you are']],
  [['its', 'belongs to it'], ["it's", 'it is']],
  [['where', 'which place'], ['wear', 'have clothes on']],
  [['here', 'this place'], ['hear', 'with your ears']],
  [['know', 'in your head'], ['no', 'not yes']],
  [['write', 'with a pencil'], ['right', 'correct, or not left']],
  [['weather', 'rain or sun'], ['whether', 'if']],
  [['through', 'in one side and out the other'], ['threw', 'tossed a ball']],
  [['by', 'next to'], ['buy', 'with money'], ['bye', 'see you later']],
  [['see', 'with your eyes'], ['sea', 'the ocean']],
  [['would', 'I … like some'], ['wood', 'from a tree']],
  [['new', 'not old'], ['knew', 'had it in your head']],
  [['one', 'the number 1'], ['won', 'came first']],
  [['our', 'belongs to us'], ['hour', '60 minutes']],
  [['peace', 'calm and quiet'], ['piece', 'a bit of something']],
  [['break', 'smash, or a rest'], ['brake', 'stops a bike']],
  [['plain', 'simple'], ['plane', 'flies in the sky']],
  [['past', 'time gone by'], ['passed', 'went by, or did well in a test']],
  [['aloud', 'so people can hear'], ['allowed', 'you may']],
  [['bear', 'the animal'], ['bare', 'nothing on']],
  [['flour', 'for baking'], ['flower', 'in the garden']],
  [['meat', 'to eat'], ['meet', 'get to know a friend']],
  [['night', 'when it is dark'], ['knight', 'wears armour']],
  [['sun', 'in the sky'], ['son', 'a boy child']],
  [['tail', 'on a dog'], ['tale', 'a story']],
  [['week', '7 days'], ['weak', 'not strong']],
  [['made', 'built it'], ['maid', 'a helper']],
  [['hole', 'a gap in the ground'], ['whole', 'all of it']],
  [['blue', 'the colour'], ['blew', 'what the wind did']],
  [['great', 'very good'], ['grate', 'shred cheese']],
  [['steal', 'take what is not yours'], ['steel', 'strong metal']],
];

const COMMON = `accident actually address again against almost although always amazing animal another answer anxious appear appearance
argument around asked attention autumn awkward balloon beginning behaviour bicycle biscuit breakfast breath breathe bridge brought build building
business busy calendar careful castle caught centre certain challenge character chocolate church climb clothes comfortable coming completely
conscience conscious continue could country courage cousin curious dangerous daughter decided decision description dessert desert diary
difficult disappear disappointed discover discussion doctor doesn't dragon during early earth either embarrassed enemy enough environment especially
everyone everything everywhere excellent except excited exciting exercise experience explain extremely eyes family famous fierce finished foreign forest forty
forward friends frightened fruit generally gentle ghost government grammar grateful group guard guess guide happened haven't
headache heard heart heavy height heroes honest horse hospital humour hundred hungry imagine immediately important information instead interested
interesting interrupt island jealous jewellery journey kingdom kitchen knife knowledge language laugh laughed learn library light lightning listen little
lonely loose lose magazine maybe measure medicine minute mischievous money morning mountain mysterious mystery narrow
nervous neighbour neither nervously nothing noticed obviously occasion occasionally ocean once opposite ordinary other ourselves parents
particular patient perfect perhaps person picture pleasure possible practice practise prepare prince princess probably promise pronunciation queen question
quick quiet quietly quite realise reason recognise recommend remember rhythm ridiculous rough said sandwich Saturday Wednesday
scared school science scissors secret sentence several should shoulder signature similar sincerely sister soldier someone something
special squeeze stomach stopped straight strength stretch success suddenly suggest suppose swimming sword system teacher
temperature terrible theatre themselves therefore thought thousand together tongue tonight touch tried trouble truly twelfth
umbrella uncomfortable unfortunately unusual usually vegetable village visitor voice watch weird went whisper whistle who whose wonderful
world worried wrong yacht yesterday young`.split(/\s+/);

const key = (w) => w.toLowerCase();
export const RECORDED = new Map([...STARTER.map(([w]) => w), ...HOMOPHONES.flat().map(([w]) => w), ...COMMON].map((w) => [key(w), w]));
// Fixed lines, at audio/ask/s-<name>.mp3
export const LINES = {
  test: 'Test time! Spell these words, and then you can ask for more.',
  pass: 'Well done! You can ask for more words now.',
  right: 'You knew it!',
};
