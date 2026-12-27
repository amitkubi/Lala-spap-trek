// Everything that changes from time to time: prices, tours, phone number, photo captions.
// Each text is a pair: [English, Vietnamese]. Longer page texts are in src/pages/.

export const SITE = {
  name: 'Lala Sapa Trek',
  url: 'https://sapa.lalastreks.workers.dev', // the public address without a slash at the end, for example https://example.com. Turns on link previews and the sitemap
  whatsapp: '84834532263', // country code first, digits only
};

const ONE_DAY = ['5 to 6 hours', '5 đến 6 tiếng'];

// title: the page title in Google. summary: shown on the tour page and under the link in Google; {price} is filled in from the price.
// walks: the drawn maps, one per day (see WALKS). pins: places marked on the area map (see PLACES).
// photo: big picture, described by alt. photo2: picture beside "What's included". level: 1 (easy) to 5 (hard).
export const TOURS = [
  {
    id: 'valley', walks: ['valley'], pins: ['sapa', 'yLinhHo', 'laoChai', 'taVan'], photo: 'terrace', photo2: 'lunch', alt2: ['Lunch dishes laid out on a wooden table', 'Các món ăn trưa bày trên bàn gỗ'],
    name: ['1-day valley trek', 'Trek thung lũng 1 ngày'], time: ONE_DAY,
    level: 2, levelText: ['Easy to moderate', 'Dễ đến trung bình'], price: ['500,000₫', '500.000₫'],
    title: ['Lao Chai and Ta Van trek, 1 day from Sapa', 'Trek Lao Chải, Tả Van 1 ngày từ Sa Pa'],
    alt: ['A wooden house among green rice terraces near Sapa', 'Ngôi nhà gỗ giữa ruộng bậc thang xanh gần Sa Pa'],
    summary: ['A 5 to 6 hour guided walk from Sapa town through Y Linh Ho and Lao Chai to Ta Van. Easy to moderate, {price} per person with meals, pickup and the ride back.', 'Chuyến đi bộ 5 đến 6 tiếng cùng Lala từ thị xã Sa Pa qua Ý Linh Hồ, Lao Chải đến Tả Van. Dễ đến trung bình, {price} mỗi người, gồm bữa ăn, đón và xe đưa về.'],
    intro: ['Down through terraced rice fields, from village to village.', 'Đi xuống qua ruộng bậc thang, từ bản này sang bản khác.'],
    route: [
      [['Sapa town', 'Thị xã Sa Pa'], ['Lala picks you up', 'Lala đón bạn']],
      [['Y Linh Ho', 'Ý Linh Hồ']],
      [['Lao Chai', 'Lao Chải']],
      [['Ta Van', 'Tả Van'], ['Then the ride back', 'Sau đó xe đưa về']],
    ],
  },
  {
    id: 'mountain', walks: ['mountain'], pins: ['sapa', 'hauThao'], photo: 'mountain', position: '50% 68%', photo2: 'trail', alt2: ['Guests walking down a stony path beside bamboo', 'Khách đi xuống con đường đá bên rặng tre'],
    name: ['1-day mountain trek', 'Trek núi 1 ngày'], time: ONE_DAY,
    level: 4, levelText: ['Moderate to hard', 'Trung bình đến khó'], price: ['500,000₫', '500.000₫'],
    title: ['Sapa mountain trek, 1 day to 1,850 m', 'Trek núi Sa Pa 1 ngày, lên 1.850 m'],
    alt: ['Sapa town seen from a mountainside under a blue sky', 'Thị xã Sa Pa nhìn từ sườn núi dưới trời xanh'],
    summary: ['A 5 to 6 hour climb up Dragon Mountain with Lala, to about 1,850 m, with lunch in Hang Da. Moderate to hard, {price} per person with meals, pickup and the ride back.', 'Leo núi 5 đến 6 tiếng cùng Lala từ thị xã Sa Pa lên khoảng 1.850 m, ăn trưa ở Hang Đá. Trung bình đến khó, {price} mỗi người, gồm bữa ăn, đón và xe đưa về.'],
    intro: ['A climb up Dragon Mountain to about 1,850 m, with wide valley views on a clear day.', 'Leo lên khoảng 1.850 m, ngắm toàn cảnh thung lũng khi trời quang.'],
    route: [
      [['Sapa town', 'Thị xã Sa Pa'], ['Lala picks you up', 'Lala đón bạn']],
      [['Up Dragon Mountain', 'Leo núi'], ['To about 1,850 m, with valley views', 'Lên khoảng 1.850 m, ngắm thung lũng']],
      [['Hang Da', 'Hang Đá'], ['Lunch in the village', 'Ăn trưa trong bản']],
      [['Hau Thao', 'Hầu Thào'], ['Then the ride back', 'Sau đó xe đưa về']],
    ],
  },
  {
    id: 'two-days', walks: ['mountain', 'villages'], pins: ['sapa', 'hauThao', 'taVan', 'laoChai'], photo: 'sky', photo2: 'table', alt2: ['Guests around a homestay dinner table', 'Khách quây quần bên bàn ăn tối tại homestay'], homestay: true,
    name: ['2 days, 1 night', '2 ngày 1 đêm'], time: ['2 days, 1 night', '2 ngày 1 đêm'],
    level: 3, levelText: ['Moderate', 'Trung bình'], price: ['1,000,000₫', '1.000.000₫'],
    title: ['Sapa trek with homestay, 2 days 1 night', 'Trek Sa Pa 2 ngày 1 đêm, ngủ homestay'],
    alt: ['Rice terraces above a wide valley near Sapa', 'Ruộng bậc thang phía trên thung lũng rộng gần Sa Pa'],
    summary: ['A 2-day guided trek from Sapa town with a night in a family homestay in Hau Thao, the village where Lala lives. Moderate, {price} per person with the homestay, meals, pickup and the ride back.', 'Chuyến trek 2 ngày cùng Lala từ thị xã Sa Pa, ngủ một đêm tại homestay gia đình ở Hầu Thào, bản nơi Lala sống. Trung bình, {price} mỗi người, gồm homestay, bữa ăn, đón và xe đưa về.'],
    intro: ['Usually one mountain day and one village day, with a night in a family homestay in Hau Thao.', 'Thường gồm một ngày đi núi và một ngày thăm bản, ngủ đêm tại homestay gia đình ở Hầu Thào.'],
    route: [
      [['Day 1', 'Ngày 1'], ['Usually Dragon Mountain, with lunch in Hang Da', 'Thường là đi núi, ăn trưa ở Hang Đá']],
      [['Night in Hau Thao', 'Đêm ở Hầu Thào'], ['Family homestay, home-cooked dinner', 'Homestay gia đình, bữa tối nhà nấu']],
      [['Day 2', 'Ngày 2'], ['Usually the villages, then the ride back', 'Thường là thăm bản, rồi xe đưa về']],
    ],
  },
  {
    id: 'three-days', walks: ['mountain', 'loop', 'villages'], pins: ['sapa', 'hauThao', 'taVan', 'laoChai'], photo: 'bamboo', photo2: 'dinner', alt2: ['A round table full of home-cooked dishes', 'Bàn tròn đầy món ăn nhà nấu'], homestay: true,
    name: ['3 days, 2 nights', '3 ngày 2 đêm'], time: ['3 days, 2 nights', '3 ngày 2 đêm'],
    level: 3, levelText: ['Moderate', 'Trung bình'], price: ['1,500,000₫', '1.500.000₫'],
    title: ['Sapa trek with homestay, 3 days 2 nights', 'Trek Sa Pa 3 ngày 2 đêm, ngủ homestay'],
    alt: ['A path through a tall bamboo forest', 'Lối đi xuyên qua rừng tre cao'],
    summary: ['A 3-day guided trek from Sapa town with two nights in a family homestay in Hau Thao, the village where Lala lives. Moderate, {price} per person with the homestay, meals, pickup and the ride back.', 'Chuyến trek 3 ngày cùng Lala từ thị xã Sa Pa, ngủ hai đêm tại homestay gia đình ở Hầu Thào, bản nơi Lala sống. Trung bình, {price} mỗi người, gồm homestay, bữa ăn, đón và xe đưa về.'],
    intro: ['Mountain days and village days, with two nights in a family homestay in Hau Thao.', 'Những ngày đi núi và thăm bản, ngủ hai đêm tại homestay gia đình ở Hầu Thào.'],
    route: [
      [['Day 1', 'Ngày 1'], ['Usually Dragon Mountain, lunch in Hang Da, night in Hau Thao', 'Thường là đi núi, ăn trưa ở Hang Đá, ngủ đêm ở Hầu Thào']],
      [['Day 2', 'Ngày 2'], ['Usually a loop walk, night in Hau Thao', 'Thường là đi một vòng quanh bản, ngủ đêm ở Hầu Thào']],
      [['Day 3', 'Ngày 3'], ['Usually the villages, then the ride back', 'Thường là thăm bản, rồi xe đưa về']],
    ],
  },
  {
    id: 'fansipan', pins: ['sapa', 'fansipan'], photo: 'ridge', name: ['Fansipan', 'Fansipan'], onRequest: true,
    level: 5, levelText: ['Hard', 'Khó'], price: ['Price on request', 'Giá theo yêu cầu'],
    title: ['Fansipan trek from Sapa, on request', 'Trek Fansipan từ Sa Pa, theo yêu cầu'],
    alt: ['Terraced hillsides below a mountain ridge', 'Sườn đồi ruộng bậc thang dưới dãy núi'],
    summary: ['A hard guided trek on Fansipan from Sapa, arranged on request. Ask Lala on WhatsApp about dates, route and price.', 'Cung trek Fansipan khó từ Sa Pa, tổ chức theo yêu cầu. Hỏi Lala qua WhatsApp về ngày đi, lộ trình và giá.'],
    intro: ['A hard trek, arranged on request. Ask Lala about dates, route and price.', 'Cung đường khó, tổ chức theo yêu cầu. Hỏi Lala về ngày đi, lộ trình và giá.'],
  },
];

// ---------- maps ----------
// Places by name. geo: the real position, for the pin on the area map.
// Sa Seng, Hang Da, Su Pan and Giang Ta Chai have no pin, because OpenStreetMap does not show for certain where they are.
export const PLACES = {
  sapa: { name: ['Sapa town', 'Thị xã Sa Pa'], geo: [22.3355, 103.8420] },
  yLinhHo: { name: ['Y Linh Ho', 'Ý Linh Hồ'], geo: [22.3144, 103.8573] },
  laoChai: { name: ['Lao Chai', 'Lao Chải'], geo: [22.3048, 103.8835] },
  taVan: { name: ['Ta Van', 'Tả Van'], geo: [22.2960, 103.8980] },
  hauThao: { name: ['Hau Thao', 'Hầu Thào'], geo: [22.2973, 103.9198] },
  fansipan: { name: ['Fansipan', 'Fansipan'], geo: [22.3033, 103.7750] },
  saSeng: { name: ['Sa Seng mountain', 'Núi Sa Séng'] },
  hangDa: { name: ['Hang Da', 'Hang Đá'] },
  suPan: { name: ['Su Pan', 'Sử Pán'] },
  giangTaChai: { name: ['Giang Ta Chai', 'Giàng Tả Chải'] },
};

// The drawn maps. stops: [place, x, y, side of the label] on a drawing 600 wide and 440 high. loop: the walk ends where it starts.
export const WALKS = {
  valley: { color: 'blue', time: ONE_DAY, river: true, stops: [['sapa', 90, 130, 'right'], ['yLinhHo', 190, 235, 'right'], ['laoChai', 330, 300, 'below'], ['taVan', 490, 345, 'above']] },
  mountain: { color: 'blue', km: 15, time: ONE_DAY, stops: [['sapa', 125, 185, 'below'], ['saSeng', 340, 140, 'above'], ['hangDa', 270, 260, 'left'], ['hauThao', 480, 335, 'below']] },
  loop: { color: 'sun', km: 7, time: ['3 to 4 hours', '3 đến 4 tiếng'], loop: true, stops: [['hauThao', 190, 145, 'above'], ['suPan', 470, 215, 'above'], ['giangTaChai', 250, 340, 'below']] },
  villages: { color: 'brown', km: 7, time: ['3 to 4 hours', '3 đến 4 tiếng'], river: true, stops: [['hauThao', 480, 140, 'above'], ['taVan', 330, 325, 'right'], ['laoChai', 120, 240, 'above']] },
};

// Questions and answers on the Tours page
export const FAQ = [
  [['How much does a trek in Sapa with Lala cost?', 'Đi trek Sa Pa cùng Lala giá bao nhiêu?'], ['A 1-day trek is {price:valley} per person, 2 days with one night is {price:two-days}, and 3 days with two nights is {price:three-days}. Children pay the same price. Groups get a discount: ask on WhatsApp.', 'Trek 1 ngày giá {price:valley} mỗi người, 2 ngày 1 đêm giá {price:two-days}, 3 ngày 2 đêm giá {price:three-days}. Trẻ em trả cùng mức giá. Đi theo nhóm được giảm giá, hãy hỏi qua WhatsApp.']],
  [['Which trek is the easiest?', 'Cung nào dễ nhất?'], ['The 1-day valley trek, which is easy to moderate. The mountain trek is moderate to hard, with a climb to about 1,850 m. Paths get muddy in the rainy season.', 'Trek thung lũng 1 ngày, mức dễ đến trung bình. Trek núi ở mức trung bình đến khó, leo lên khoảng 1.850 m. Đường lầy lội vào mùa mưa.']],
  [['Where do guests sleep on the longer treks?', 'Khách ngủ ở đâu khi đi nhiều ngày?'], ['In a family homestay in Hau Thao, the village where Lala lives, with home-cooked food. Rooms are private or shared, depending on the group. Bathrooms are shared, with a western toilet and a shower.', 'Tại homestay gia đình ở Hầu Thào, bản nơi Lala sống, với bữa ăn nhà nấu. Phòng riêng hoặc phòng chung tùy số người. Phòng tắm dùng chung, có bồn cầu và vòi sen.']],
  [['Can I come alone?', 'Tôi đi một mình được không?'], ['Yes. If you travel alone, you can join other guests.', 'Được. Nếu đi một mình, bạn có thể ghép đoàn với khách khác.']],
  [['Is there vegetarian or vegan food?', 'Có món chay không?'], ['Yes, both. Tell Lala when you book.', 'Có, cả món chay và thuần chay. Hãy báo Lala khi đặt tour.']],
  [['How do I book?', 'Đặt tour như thế nào?'], ['Send Lala a voice or text message on WhatsApp and agree a day with her. She guides in English and Vietnamese. You pay in cash on the day.', 'Gửi tin nhắn thoại hoặc tin nhắn chữ cho Lala qua WhatsApp để hẹn ngày. Chị dẫn tour bằng tiếng Anh và tiếng Việt. Bạn trả tiền mặt trong ngày đi.']],
];

// The sideways photo strip on the home page. The texts are not shown: they describe the photos to blind visitors and Google.
export const STRIP = [
  ['grasshorse', ['A little horse folded from grass', 'Chú ngựa nhỏ gấp bằng cỏ']],
  ['trail', ['Down through the bamboo', 'Xuống dốc qua rặng tre']],
  ['indigo', ['Hands stained by leaves', 'Bàn tay nhuộm màu lá']],
  ['planting', ['Rice planting', 'Mùa cấy lúa']],
  ['leafheart', ['A heart woven from leaves', 'Trái tim đan bằng lá']],
  ['buffalo', ['Buffalo on the hillside', 'Trâu trên sườn đồi']],
  ['gold', ['Terraces before harvest', 'Ruộng bậc thang trước mùa gặt']],
];

// Page titles and the short texts that Google and WhatsApp show under a link
export const PAGES = {
  home: { title: ['Trekking in Sapa with a Black Hmong guide', 'Trekking Sa Pa cùng hướng dẫn viên Mông Đen'], text: ['Treks through rice terraces, mountain paths and villages with Lala, a Black Hmong guide who lives in Hau Thao. One to three days, from 500,000₫ per person.', 'Trekking qua ruộng bậc thang, đường núi và bản làng cùng Lala, hướng dẫn viên người Mông Đen sống ở Hầu Thào. Từ một đến ba ngày, giá từ 500.000₫ mỗi người.'], photo: 'view' },
  tours: { title: ['Sapa trekking tours and prices', 'Tour trekking Sa Pa và giá'], text: ['Valley, mountain and homestay treks from Sapa town, with meals, pickup and the ride back included.', 'Trek thung lũng, trek núi và homestay từ thị xã Sa Pa, đã gồm bữa ăn, đón và xe đưa về.'], photo: 'terrace' },
  about: { title: ['Lala, Black Hmong trekking guide in Sapa', 'Lala, hướng dẫn viên người Mông Đen ở Sa Pa'], text: ['Lala was born and raised in Ta Van and lives in Hau Thao. Read how she became a trekking guide in the mountains around Sapa.', 'Lala sinh ra và lớn lên ở bản Tả Van, hiện sống ở Hầu Thào. Đọc câu chuyện chị trở thành hướng dẫn viên trekking ở vùng núi Sa Pa.'], photo: 'lala' },
  'getting-here': { title: ['How to get from Hanoi to Sapa', 'Cách đi từ Hà Nội đến Sa Pa'], text: ['How to get from Hanoi to Sapa town by bus, van or night train. Lala picks you up in town.', 'Cách đi từ Hà Nội đến thị xã Sa Pa bằng xe khách, limousine hoặc tàu đêm. Lala đón bạn tại thị xã.'], photo: 'hillside' },
  reviews: { title: ['Reviews of trekking in Sapa with Lala', 'Đánh giá trekking Sa Pa cùng Lala'], text: ['What guests say about trekking with Lala, and a place to leave your own review.', 'Khách nói gì về chuyến trekking cùng Lala, và nơi để bạn viết đánh giá.'], photo: 'hearts' },
  contact: { title: ['Contact Lala on WhatsApp', 'Liên hệ Lala qua WhatsApp'], text: ['Send Lala a voice message on WhatsApp to ask about dates and book your trek.', 'Gửi tin nhắn thoại cho Lala qua WhatsApp để hỏi ngày và đặt tour.'], photo: 'rest' },
};
