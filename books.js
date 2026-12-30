// Book facts: section | traditional author | rough date | one line. Dates and authors follow common traditional views.
const SECTIONS=[['Law','The first five books'],['History','From Joshua to the return'],['Poetry and wisdom','Songs, sayings and questions'],['Major prophets','The long scrolls'],['Minor prophets','The book of the Twelve'],['Gospels and Acts','Jesus and the first church'],['Letters of Paul','Romans to Philemon'],['General letters','Hebrews to Jude'],['Prophecy','The last word']];
const BOOKS=`GEN|0|Moses|1400s BC|Creation, the fall, and the family God chooses.
EXO|0|Moses|1400s BC|Rescue from Egypt and the covenant at Sinai.
LEV|0|Moses|1400s BC|How a holy God lives among His people.
NUM|0|Moses|1400s BC|Forty years in the wilderness.
DEU|0|Moses|1400s BC|Moses' last words before the promised land.
JOS|1|Joshua|1300s BC|Entering and settling the land.
JDG|1|Samuel|1000s BC|A cycle of falling away and being rescued.
RUT|1|Samuel|1000s BC|Loyal love in a dark time.
1SA|1|Samuel and others|900s BC|Samuel, Saul and the rise of David.
2SA|1|Samuel and others|900s BC|David's reign, his failure and God's promise.
1KI|1|Jeremiah|500s BC|Solomon's temple and a kingdom torn in two.
2KI|1|Jeremiah|500s BC|Elisha, the kings and the road to exile.
1CH|1|Ezra|400s BC|David's story retold for a people coming home.
2CH|1|Ezra|400s BC|Judah's kings and the house of God.
EZR|1|Ezra|400s BC|The exiles return and rebuild the temple.
NEH|1|Nehemiah|400s BC|Rebuilding the walls of Jerusalem.
EST|1|Unknown|400s BC|A queen risks everything to save her people.
JOB|2|Unknown|Uncertain|Suffering, and the God who answers from the storm.
PSA|2|David and others|1400s to 400s BC|Prayers and songs for every season of the soul.
PRO|2|Solomon and others|900s BC|Wisdom for ordinary days.
ECC|2|Solomon|900s BC|What lasts when everything else is vapor.
SNG|2|Solomon|900s BC|A celebration of love.
ISA|3|Isaiah|700s BC|Judgment, comfort and the suffering Servant.
JER|3|Jeremiah|600s BC|A weeping prophet and a new covenant.
LAM|3|Jeremiah|500s BC|Grief over Jerusalem, and mercies new each morning.
EZK|3|Ezekiel|500s BC|Visions of glory, and dry bones that live.
DAN|3|Daniel|500s BC|Faithfulness in Babylon and a kingdom without end.
HOS|4|Hosea|700s BC|God's stubborn love for an unfaithful people.
JOL|4|Joel|Uncertain|Locusts, repentance and the Spirit poured out.
AMO|4|Amos|700s BC|Let justice roll on like a river.
OBA|4|Obadiah|500s BC|Edom's pride brought low.
JON|4|Jonah|700s BC|A runaway prophet and a merciful God.
MIC|4|Micah|700s BC|Act justly, love mercy, walk humbly.
NAM|4|Nahum|600s BC|The fall of Nineveh.
HAB|4|Habakkuk|600s BC|Hard questions, and faith that rejoices anyway.
ZEP|4|Zephaniah|600s BC|The day of the LORD, and God singing over His people.
HAG|4|Haggai|520 BC|Build the house of God first.
ZEC|4|Zechariah|520 BC|Night visions and a coming King.
MAL|4|Malachi|400s BC|A last call before four centuries of silence.
MAT|5|Matthew|AD 50 to 70|Jesus the promised King.
MRK|5|Mark|AD 50 to 70|Jesus in action, the shortest Gospel.
LUK|5|Luke|AD 60 to 80|Jesus who seeks and saves the lost.
JHN|5|John|AD 80 to 95|Jesus the Son of God, written so you may believe.
ACT|5|Luke|AD 60 to 80|The Spirit, the church and the ends of the earth.
ROM|6|Paul|AD 57|The good news, explained from start to finish.
1CO|6|Paul|AD 55|A messy church, and the way of love.
2CO|6|Paul|AD 56|Strength made perfect in weakness.
GAL|6|Paul|AD 49 to 55|Set free by grace, not by law.
EPH|6|Paul|AD 60 to 62|New life in Christ and the armor of God.
PHP|6|Paul|AD 60 to 62|Joy, written from prison.
COL|6|Paul|AD 60 to 62|Christ above all things.
1TH|6|Paul|AD 50 to 51|Living ready for Christ's return.
2TH|6|Paul|AD 51 to 52|Stand firm and keep working.
1TI|6|Paul|AD 62 to 64|Guidance for a young pastor.
2TI|6|Paul|AD 64 to 67|Paul's farewell: finish the race.
TIT|6|Paul|AD 62 to 64|Good news that produces good works.
PHM|6|Paul|AD 60 to 62|Welcome a runaway as a brother.
HEB|7|Unknown|AD 60 to 70|Jesus is better than everything before Him.
JAS|7|James|AD 45 to 62|Faith that shows itself in action.
1PE|7|Peter|AD 62 to 64|Hope for people who suffer.
2PE|7|Peter|AD 64 to 68|Grow in grace and beware false teachers.
1JN|7|John|AD 85 to 95|God is light and God is love.
2JN|7|John|AD 85 to 95|Walk in truth and love.
3JN|7|John|AD 85 to 95|Welcome those who carry the truth.
JUD|7|Jude|AD 65 to 80|Contend for the faith.
REV|8|John|AD 95|The Lamb wins, and all things are made new.`.split('\n').map(l=>{const[id,s,by,when,line]=l.split('|');return{id,s:+s,by,when,line}});

// Engravings by Gustave Dore placed at the chapters they illustrate.
const PLATES={'GEN-11':['006','The Tower of Babel'],'GEN-22':['011','Abraham and Isaac'],'GEN-41':['017','Joseph before Pharaoh'],'EXO-2':['019','Moses drawn from the river'],'RUT-1':['028','Naomi and Ruth'],'RUT-2':['029','Ruth and Boaz'],'1SA-18':['031','Saul and David'],'1KI-5':['038','Cedars for the temple'],'2KI-2':['041','Elijah taken up'],'EZK-2':['047','Ezekiel prophesying'],'EZK-37':['048','The valley of dry bones'],'DAN-6':['052',"Daniel in the lions' den"],'JON-3':['054','Jonah at Nineveh'],'MAT-2':['058','The star in the east'],'MAT-4':['062','Jesus healing the sick'],'MAT-5':['063','The Sermon on the Mount'],'MAT-8':['064','Jesus stills the storm'],'MAT-14':['068','Jesus walks on the water'],'MAT-21':['069','The entry into Jerusalem'],'MAT-26':['085','The betrayal'],'MAT-27':['088','The crucifixion'],'MAT-28':['091','The angel at the tomb'],'MRK-1':['062','Jesus healing the sick'],'MRK-4':['064','Jesus stills the storm'],'MRK-15':['086','Jesus falls under the cross'],'MRK-16':['091','The angel at the tomb'],'LUK-2':['057','The nativity'],'LUK-10':['073','The good Samaritan'],'LUK-15':['075','The prodigal son'],'LUK-22':['083','The agony in the garden'],'LUK-23':['088','The crucifixion'],'LUK-24':['092','The road to Emmaus'],'JHN-4':['078','The woman at the well'],'JHN-6':['068','Jesus walks on the water'],'JHN-11':['080','Lazarus raised'],'JHN-19':['090','The burial of Jesus'],'ACT-1':['093','The ascension'],'ACT-12':['096','Peter freed from prison'],'ACT-19':['097','Paul at Ephesus'],'REV-6':['100','The pale horse']};

// The scroll story on the home page. r = words Jesus speaks (red).
const STORY=[['The promise','011','GEN',22,8,'“God Himself will provide the lamb for the burnt offering, my son.”',0],['The rescue','019','EXO',2,10,'“I drew him out of the water.”',0],['The faithful','052','DAN',6,22,'“My God sent His angel and shut the mouths of the lions.”',0],['The birth','057','LUK',2,11,'“Today in the city of David a Savior has been born to you. He is Christ the Lord!”',0],['The teacher','063','MAT',5,8,'“Blessed are the pure in heart, for they will see God.”',1],['The cross','088','LUK',23,34,'“Father, forgive them, for they do not know what they are doing.”',1],['The empty tomb','091','MAT',28,6,'“He is not here; He has risen, just as He said!”',0],['The Living Lamb','093','ACT',1,8,'“…you will be My witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth.”',1]];

// Translations on the shelf. dir: folder under data/. g: its shelf in VGROUPS. ai: may the text be read by live voices or shown to Berea?
// packs: seven books to a file, 0.json to 9.json, instead of a file for each book.
// Anything under copyright must be ai:false unless its license says otherwise.
const VGROUPS=['Easy to read','Word for word','Classic'];
const VERSIONS={
 BSB:{n:'Berean Standard Bible',dir:'',ai:true,y:'2023',d:'Clear, modern English. The one our narrators have recorded.',s:'“For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.”',g:0},
 MSB:{n:'Majority Standard Bible',dir:'msb/',packs:true,ai:true,y:'2023',d:'The Berean’s sister. Its New Testament follows the Greek wording found in most old copies.',s:'“For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.”',g:0},
 WEB:{n:'World English Bible',dir:'web/',ai:true,y:'2000, still revised',d:'Plain modern English that uses God’s name, Yahweh, in the Old Testament.',s:'For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.',g:0},
 WEBBE:{n:'World English Bible, British Edition',dir:'webbe/',packs:true,ai:true,y:'2000, still revised',d:'The World English with British spelling, and LORD in place of Yahweh.',s:'“For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.',g:0},
 NHEB:{n:'New Heart English Bible',dir:'nheb/',packs:true,ai:true,y:'2008, still revised',d:'Smooth modern English. This copy leaves out the headings over the Psalms.',s:'For God loved the world in this way: He gave his only Son, so that everyone who believes in him would not perish, but have everlasting life.',g:0},
 BBE:{n:'Bible in Basic English',dir:'bbe/',packs:true,ai:true,y:'1949 to 1964',d:'Told in about a thousand simple words. Good for children and new English readers.',s:'For God had such love for the world that he gave his only Son, so that whoever has faith in him may not come to destruction but have eternal life.',g:0},
 ASV:{n:'American Standard Version',dir:'asv/',ai:true,y:'1901',d:'Very literal, close to the King James, with the name Jehovah.',s:'For God so loved the world, that he gave his only begotten Son, that whosoever believeth on him should not perish, but have eternal life.',g:1},
 LSV:{n:'Literal Standard Version',dir:'lsv/',packs:true,ai:true,y:'2020',d:'Very close to the Hebrew and Greek, with God’s name written YHWH. Words in brackets were added for sense.',s:'for God so loved the world that He gave the only begotten Son, that everyone who is believing in Him may not perish, but may have continuous life.',g:1},
 YLT:{n:'Young’s Literal Translation',dir:'ylt/',packs:true,ai:true,y:'1862, revised 1898',d:'Keeps even the Hebrew and Greek verb tenses. Odd at first, good for study.',s:'for God did so love the world, that His Son—the only begotten—He gave, that every one who is believing in him may not perish, but may have life age-during.',g:1},
 DBY:{n:'Darby Bible',dir:'dby/',packs:true,ai:true,y:'1890',d:'John Nelson Darby’s careful study translation.',s:'For God so loved the world, that he gave his only-begotten Son, that whosoever believes on him may not perish, but have life eternal.',g:1},
 KJV:{n:'King James Version',dir:'kjv/',ai:true,y:'1611, in its 1769 spelling',d:'The stately classic. Slanted words were added by the translators.',s:'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',g:2},
 GNV:{n:'Geneva Bible',dir:'gnv/',packs:true,ai:true,y:'1599',d:'The Bible of the Pilgrims, in its first spelling, where u and v trade places.',s:'For God so loued the worlde, that hee hath giuen his onely begotten Sonne, that whosoeuer beleeueth in him, should not perish, but haue euerlasting life.',g:2},
 DRA:{n:'Douay-Rheims Bible',dir:'dra/',packs:true,ai:true,y:'1899 American edition',d:'The old English Catholic Bible, made from the Latin. Here it has the 66 books of the other versions, with their Psalm numbers.',s:'For God so loved the world, as to give his only begotten Son; that whosoever believeth in him, may not perish, but may have life everlasting.',g:2},
 RV:{n:'Revised Version',dir:'rv/',packs:true,ai:true,y:'1885',d:'Britain’s first great update of the King James.',s:'For God so loved the world, that he gave his only begotten Son, that whosoever believeth on him should not perish, but have eternal life.',g:2}};
// Wanted, but still under copyright and not licensed to this site.
const WANTED=[['NIV','New International Version','Its publisher, Biblica, has to license it to this site first.'],['ESV','English Standard Version','Planned. It needs a key from its publisher, Crossway.'],['NLT','New Living Translation','Its publisher, Tyndale, allows 500 verses without a license, not a whole Bible.'],['NKJV','New King James Version','Its publisher, HarperCollins, asks for a license and a fee.'],['NASB','New American Standard Bible','The Lockman Foundation has to license it first.'],['AMP','Amplified Bible','The Lockman Foundation has to license it first.'],['CSB','Christian Standard Bible','It is under copyright, so it needs its publisher’s permission.'],['NET','New English Translation','Its publisher allows quotations. The whole text needs its permission.']];
