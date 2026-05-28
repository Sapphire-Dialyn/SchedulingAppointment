import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion"

export function FAQSection() {
  const faqs = [
    {
      question: "Làm thế nào để đặt lịch khám?",
      answer:
        "Bạn có thể đặt lịch khám bằng cách truy cập website, chọn chuyên khoa, bác sĩ và thời gian phù hợp, sau đó điền thông tin và thanh toán.",
    },
    {
      question: "Tôi có thể hủy lịch khám không?",
      answer: "Có, bạn có thể hủy lịch khám trước 24 giờ so với thời gian khám đã đặt. Phí khám sẽ được hoàn lại 100%.",
    },
    {
      question: "Các hình thức thanh toán được hỗ trợ?",
      answer:
        "Chúng tôi hỗ trợ thanh toán qua thẻ ATM, thẻ tín dụng, ví điện tử (MoMo, ZaloPay) và chuyển khoản ngân hàng.",
    },
    {
      question: "Tôi có nhận được xác nhận lịch khám không?",
      answer: "Có, sau khi đặt lịch thành công, bạn sẽ nhận được SMS và email xác nhận với đầy đủ thông tin lịch khám.",
    },
    {
      question: "Dịch vụ có hoạt động 24/7 không?",
      answer:
        "Website đặt lịch hoạt động 24/7. Tuy nhiên, thời gian khám bệnh sẽ theo lịch làm việc của từng bệnh viện và bác sĩ.",
    },
  ]

  return (
    <section className="py-20 bg-gradient-to-b from-white to-blue-50/50 dark:from-gray-900 dark:to-blue-950/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20 mb-6">
            <span className="text-sm font-medium text-primary">Hỗ trợ</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Câu hỏi thường gặp</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Những thắc mắc phổ biến về dịch vụ đặt lịch khám của chúng tôi
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg px-6 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <AccordionTrigger className="text-left font-medium py-4 hover:text-primary transition-colors duration-300">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4 leading-relaxed">{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Support CTA */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center px-6 py-3 bg-primary/10 backdrop-blur-sm rounded-full border border-primary/20">
            <span className="text-sm font-medium">
              Cần hỗ trợ thêm?{" "}
              <a href="/contact" className="text-primary hover:underline">
                Liên hệ với chúng tôi
              </a>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
