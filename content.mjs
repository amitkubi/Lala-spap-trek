// Everything that changes from time to time: prices, tours, phone number, photo captions.
// Each text is a pair: [English, Vietnamese]. Longer page texts are in src/pages/.

export const SITE = {
  name: 'Lala Sapa Trek',
  url: 'https://sapa.lalastreks.workers.dev', // the public address without a slash at the end, for example https://example.com. Turns on link previews and the sitemap
  whatsapp: '84834532263', // country code first, digits only
};

const ONE_DAY = ['5 to 6 hours', '5 đến 6 tiếng'];

// photo: big picture. photo2: picture beside "What's included". level: 1 (easy) to 5 (hard).
export const TOURS = [
  {
    id: 'valley', photo: 'terrace', photo2: 'lunch', alt2: ['Lunch dishes laid out on a wooden table', 'Các món ăn trưa bày trên bàn gỗ'],
    name: ['1-day valley trek', 'Trek thung lũng 1 ngày'], time: ONE_DAY,
    level: 2, levelText: ['Easy to moderate', 'Dễ đến trung bình'], price: ['500,000₫', '500.000₫'],
    intro: ['Down through terraced rice fields, from village to village.', 'Đi xuống qua ruộng bậc thang, từ bản này sang bản khác.'],
    route: [
      [['Sapa town', 'Thị xã Sa Pa'], ['Lala picks you up', 'Lala đón bạn']],
      [['Y Linh Ho', 'Ý Linh Hồ']],
      [['Lao Chai', 'Lao Chải']],
      [['Ta Van', 'Tả Van'], ['Then the ride back', 'Sau đó xe đưa về']],
    ],
  },
  {
    id: 'mountain', photo: 'mountain', position: '50% 68%', photo2: 'trail', alt2: ['Guests walking down a stony path beside bamboo', 'Khách đi xuống con đường đá bên rặng tre'],
    name: ['1-day mountain trek', 'Trek núi 1 ngày'], time: ONE_DAY,
    level: 4, levelText: ['Moderate to hard', 'Trung bình đến khó'], price: ['500,000₫', '500.000₫'],
    intro: ['A climb to about 1,850 m, with wide valley views on a clear day.', 'Leo lên khoảng 1.850 m, ngắm toàn cảnh thung lũng khi trời quang.'],
    route: [
      [['Sapa town', 'Thị xã Sa Pa'], ['Lala picks you up', 'Lala đón bạn']],
      [['Climb to about 1,850 m', 'Leo lên khoảng 1.850 m'], ['Valley views', 'Ngắm thung lũng']],
      [['Lunch', 'Ăn trưa']],
      [['Down into the valley', 'Xuống thung lũng'], ['Then the ride back', 'Sau đó xe đưa về']],
    ],
  },
  {
    id: 'two-days', photo: 'sky', photo2: 'table', alt2: ['Guests around a homestay dinner table', 'Khách quây quần bên bàn ăn tối tại homestay'], homestay: true,
    name: ['2 days, 1 night', '2 ngày 1 đêm'], time: ['2 days, 1 night', '2 ngày 1 đêm'],
    level: 3, levelText: ['Moderate', 'Trung bình'], price: ['1,000,000₫', '1.000.000₫'],
    intro: ['Usually one mountain day and one village day, with a night in a family homestay.', 'Thường gồm một ngày đi núi và một ngày thăm bản, ngủ đêm tại homestay gia đình.'],
    route: [
      [['Day 1', 'Ngày 1'], ['Usually the mountain', 'Thường là đi núi']],
      [['Night', 'Buổi tối'], ['Family homestay, home-cooked dinner', 'Homestay gia đình, bữa tối nhà nấu']],
      [['Day 2', 'Ngày 2'], ['Usually the villages, then the ride back', 'Thường là thăm bản, rồi xe đưa về']],
    ],
  },
  {
    id: 'three-days', photo: 'bamboo', photo2: 'dinner', alt2: ['A round table full of home-cooked dishes', 'Bàn tròn đầy món ăn nhà nấu'], homestay: true,
    name: ['3 days, 2 nights', '3 ngày 2 đêm'], time: ['3 days, 2 nights', '3 ngày 2 đêm'],
    level: 3, levelText: ['Moderate', 'Trung bình'], price: ['1,500,000₫', '1.500.000₫'],
    intro: ['Mountain days and village days, with two nights in a family homestay.', 'Những ngày đi núi và thăm bản, ngủ hai đêm tại homestay gia đình.'],
    route: [
      [['Day 1', 'Ngày 1'], ['Walk, then homestay', 'Đi bộ, rồi về homestay']],
      [['Day 2', 'Ngày 2'], ['Walk, then homestay', 'Đi bộ, rồi về homestay']],
      [['Day 3', 'Ngày 3'], ['Walk, then the ride back', 'Đi bộ, rồi xe đưa về']],
    ],
  },
  {
    id: 'fansipan', photo: 'ridge', name: ['Fansipan', 'Fansipan'], onRequest: true,
    level: 5, levelText: ['Hard', 'Khó'], price: ['Price on request', 'Giá theo yêu cầu'],
    intro: ['A hard trek, arranged on request. Ask Lala about dates, route and price.', 'Cung đường khó, tổ chức theo yêu cầu. Hỏi Lala về ngày đi, lộ trình và giá.'],
  },
];

// The sideways photo strip on the home page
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
  home: { title: ['Trekking in Sapa with a Black Hmong guide', 'Trekking Sa Pa cùng hướng dẫn viên người Mông Đen'], text: ['Treks through rice terraces, mountain paths and villages with Lala, a Black Hmong guide from Ta Van. One to three days, from 500,000₫ per person.', 'Trekking qua ruộng bậc thang, đường núi và bản làng cùng Lala, hướng dẫn viên người Mông Đen ở Tả Van. Từ một đến ba ngày, giá từ 500.000₫ mỗi người.'], photo: 'view' },
  tours: { title: ['Tours and prices', 'Các tour và giá'], text: ['Valley, mountain and homestay treks from Sapa town, with meals, pickup and the ride back included.', 'Trek thung lũng, trek núi và homestay từ thị xã Sa Pa, đã gồm bữa ăn, đón và xe đưa về.'], photo: 'terrace' },
  about: { title: ['About Lala', 'Về Lala'], text: ['Lala was born and raised in Ta Van. Read how she became a trekking guide in the mountains around Sapa.', 'Lala sinh ra và lớn lên ở bản Tả Van. Đọc câu chuyện chị trở thành hướng dẫn viên trekking ở vùng núi Sa Pa.'], photo: 'lala' },
  'getting-here': { title: ['Getting to Sapa', 'Đường đến Sa Pa'], text: ['How to get from Hanoi to Sapa town by bus, van or night train. Lala picks you up in town.', 'Cách đi từ Hà Nội đến thị xã Sa Pa bằng xe khách, limousine hoặc tàu đêm. Lala đón bạn tại thị xã.'], photo: 'hillside' },
  reviews: { title: ['Reviews', 'Đánh giá'], text: ['What guests say about trekking with Lala, and a place to leave your own review.', 'Khách nói gì về chuyến trekking cùng Lala, và nơi để bạn viết đánh giá.'], photo: 'hearts' },
  contact: { title: ['Contact Lala on WhatsApp', 'Liên hệ Lala qua WhatsApp'], text: ['Send Lala a voice message on WhatsApp to ask about dates and book your trek.', 'Gửi tin nhắn thoại cho Lala qua WhatsApp để hỏi ngày và đặt tour.'], photo: 'rest' },
};
