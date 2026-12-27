# Preview the order confirmation email with sample data (needs: pip install python-liquid).
# run from repo root: python3 promo/emails/preview.py out.html
import sys, base64
from liquid import Environment
env = Environment()
env.filters["money"] = (lambda *a, **k: "${:,.2f}".format([x for x in a if isinstance(x,(int,float))][0]/100))
env.filters["money_with_currency"] = (lambda *a, **k: "${:,.2f} USD".format([x for x in a if isinstance(x,(int,float))][0]/100))
img = "data:image/png;base64," + base64.b64encode(open("promo/wolf/brootal-wolf-unisex-blue.png","rb").read()).decode()
logo = "data:image/png;base64," + base64.b64encode(open("promo/source/private/gen/brootal-kids-clean.png","rb").read()).decode()
env.filters["img_url"] = (lambda *a, **k: img)
t = env.parse(open("promo/emails/order-confirmation.liquid").read())
html = t.render({
  "shop":{"name":"Brootal Kids","email_logo_url":logo,"email_logo_width":300,"email":"","url":"https://www.brootalkids.net"},
  "order_name":"#1002", "customer":{"first_name":"Sam"},
  "line_items":[{"title":"Brootal Wolf Tee","image":True,"variant":{"title":"Light Blue / M"},"quantity":1,"final_line_price":2299}],
  "subtotal_price":2299, "discounts_savings":0, "shipping_price":800, "tax_price":0, "total_price":3099, "order_status_url":"https://example.com/status"})
open(sys.argv[1],"w").write(html)
