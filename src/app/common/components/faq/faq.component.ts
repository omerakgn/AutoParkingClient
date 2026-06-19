import { Component } from '@angular/core';


export interface FaqItem { q: string; a: string; }
export interface Category { key: string; label: string; icon: string; items: FaqItem[]; }

@Component({
  selector: 'app-faq',
  standalone: false,
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css'
})
export class FaqComponent {

  activeCategory = 'usage';
  openIndex: number | null = null;

  categories: Category[] = [
    {
      key: 'usage',
      label: 'Uygulama Kullanımı',
      icon: '📱',
      items: [
        {
          q: 'BeforePark uygulaması nasıl çalışır?',
          a: 'BeforePark, otopark alanlarını anlık olarak izleyerek boş ve dolu park yerlerini tespit eder. Mobil uygulama üzerinden konumunuza en yakın müsait park alanını görebilir, yönlendirme alabilir ve rezervasyon yapabilirsiniz.'
        },
        {
          q: 'Uygulamayı kullanmak için kayıt olmam gerekiyor mu?',
          a: 'Temel park yeri görüntüleme özelliklerini kayıt olmadan kullanabilirsiniz. Rezervasyon yapmak ve kişiselleştirilmiş özelliklerden yararlanmak için ücretsiz hesap oluşturmanız yeterlidir.'
        },
        {
          q: 'Hangi cihazlarda kullanabilirim?',
          a: 'BeforePark iOS ve Android cihazlarda çalışmaktadır. Ayrıca web tarayıcısı üzerinden de erişim sağlayabilirsiniz.'
        },
        {
          q: 'Park yeri bilgileri ne kadar güncel?',
          a: 'Doluluk verileri anlık olarak güncellenmektedir. Sistem, otopark içindeki sensörler ve kameralar aracılığıyla park alanlarını sürekli izler.'
        },
        {
          q: 'Rezervasyon ne kadar öncesinden yapılabilir?',
          a: 'Rezervasyonlarınızı en fazla 24 saat öncesinden yapabilirsiniz. Anlık rezervasyon da mümkündür.'
        }
      ]
    },
    {
      key: 'account',
      label: 'Hesap & Üyelik',
      icon: '👤',
      items: [
        {
          q: 'Nasıl hesap oluşturabilirim?',
          a: 'Uygulamayı indirip e-posta adresinizle kayıt olabilirsiniz. Kayıt işlemi yalnızca birkaç dakika sürmektedir.'
        },
        {
          q: 'Şifremi unuttum, ne yapmalıyım?',
          a: 'Giriş ekranındaki "Şifremi Unuttum" seçeneğine tıklayın. E-posta adresinize şifre sıfırlama bağlantısı gönderilecektir.'
        },
        {
          q: 'Hesabımı nasıl silebilirim?',
          a: 'Hesap silme talebinizi uygulamamızdaki hesap silme formu üzerinden iletebilirsiniz. Talebiniz incelendikten sonra hesabınız ve tüm verileriniz kalıcı olarak silinir.'
        },
        {
          q: 'Kişisel bilgilerimi güncelleyebilir miyim?',
          a: 'Evet, uygulama içindeki profil bölümünden ad, soyad ve iletişim bilgilerinizi istediğiniz zaman güncelleyebilirsiniz.'
        },
        {
          q: 'Bir hesapla birden fazla araç tanımlanabilir mi?',
          a: 'Evet, profilinize birden fazla araç plakası ekleyebilirsiniz. Rezervasyon sırasında hangi araçla geleceğinizi seçmeniz yeterlidir.'
        }
      ]
    },
    {
      key: 'payment',
      label: 'Ödeme & Fiyatlandırma',
      icon: '💳',
      items: [
        {
          q: 'Hangi ödeme yöntemlerini kullanabilirim?',
          a: 'Kredi kartı, banka kartı ve Iyzico destekli diğer ödeme yöntemlerini kullanabilirsiniz. Tüm ödemeler güvenli Iyzico altyapısı üzerinden gerçekleştirilir.'
        },
        {
          q: 'Kart bilgilerim güvende mi?',
          a: 'BeforePark kart bilgilerinizi kesinlikle saklamaz. Tüm ödeme işlemleri PCI-DSS uyumlu Iyzico altyapısı üzerinden yürütülür.'
        },
        {
          q: 'Uygulama ücretsiz mi?',
          a: 'Temel özellikler ücretsizdir. Rezervasyon ve premium özellikler için ödeme yapılmaktadır. Fiyatlar park yerine ve hizmet türüne göre değişiklik gösterir.'
        },
        {
          q: 'İptal durumunda ücret iadesi yapılıyor mu?',
          a: 'İptal koşulları hizmet sağlayıcıya göre değişmektedir. İade talepleriniz hizmet şartları çerçevesinde değerlendirilir. Detaylar için bizimle iletişime geçebilirsiniz.'
        },
        {
          q: 'Fatura alabilir miyim?',
          a: 'Evet, ödeme sonrasında uygulama üzerinden veya e-posta yoluyla fatura talebinde bulunabilirsiniz.'
        }
      ]
    },
    {
      key: 'business',
      label: 'Otopark İşletmecileri',
      icon: '🏢',
      items: [
        {
          q: 'Otopark işletmecisi olarak nasıl sisteme dahil olabilirim?',
          a: 'İletişim formu üzerinden başvurunuzu iletebilirsiniz. Ekibimiz sizi en kısa sürede arayarak kurulum ve entegrasyon sürecinizi başlatacaktır.'
        },
        {
          q: 'Sistemi kurmak için teknik bilgiye ihtiyaç var mı?',
          a: 'Hayır. Kurulum ekibimiz tüm teknik altyapıyı sizin adınıza kurar ve yapılandırır. Siz sadece yönetim panelini kullanmayı öğrenmeniz yeterlidir.'
        },
        {
          q: 'Yönetim panelinde neler yapabilirim?',
          a: 'Park alanlarınızı tanımlayabilir, doluluk durumunu anlık takip edebilir, rezervasyonları yönetebilir ve detaylı kullanım raporlarına erişebilirsiniz.'
        },
        {
          q: 'Birden fazla şubemi tek panelden yönetebilir miyim?',
          a: 'Evet. BeforePark çoklu şube yönetimini destekler. Tüm lokasyonlarınızı tek bir panelden takip edebilirsiniz.'
        },
        {
          q: 'Abonelik ücretleri nasıl belirleniyor?',
          a: 'Fiyatlandırma; otopark kapasitesi, modül sayısı ve hizmet kapsamına göre belirlenir. Detaylı fiyat bilgisi için satış ekibimizle iletişime geçebilirsiniz.'
        }
      ]
    },
    {
      key: 'support',
      label: 'Teknik & Destek',
      icon: '🛠️',
      items: [
        {
          q: 'Uygulama açılmıyor, ne yapmalıyım?',
          a: 'Önce uygulamayı kapatıp yeniden açmayı deneyin. Sorun devam ederse uygulamayı güncelleyin ya da yeniden yükleyin. Hâlâ çözülmediyse destek ekibimizle iletişime geçin.'
        },
        {
          q: 'Konum izni vermem gerekiyor mu?',
          a: 'En iyi deneyim için konum izni vermenizi öneririz. Konum izni olmadan yakınımdaki park alanlarını göremezsiniz ancak manuel arama yapabilirsiniz.'
        },
        {
          q: 'Uygulama çok fazla pil tüketiyor, ne yapabilirim?',
          a: 'Aktif navigasyon kullanmadığınızda arka planda konum erişimini kapatabilirsiniz. Ayarlar bölümünden pil optimizasyon modunu etkinleştirebilirsiniz.'
        },
        {
          q: 'Hata veya sorun bildirmek istiyorum.',
          a: 'Uygulama içindeki "Geri Bildirim" bölümünden veya iletişim formu üzerinden bize ulaşabilirsiniz. Bildirdiğiniz sorunlar en kısa sürede incelenir.'
        },
        {
          q: 'Destek ekibine nasıl ulaşabilirim?',
          a: 'info@datakritik.com adresine e-posta gönderebilir ya da uygulamamızdaki iletişim formu üzerinden mesaj iletebilirsiniz. Hafta içi 09:00–18:00 saatleri arasında yanıt verilmektedir.'
        }
      ]
    }
  ];

  get activeItems(): FaqItem[] {
    return this.categories.find(c => c.key === this.activeCategory)?.items ?? [];
  }

  toggle(index: number) {
    this.openIndex = this.openIndex === index ? null : index;
  }
}