FROM nginx:1.27-alpine
COPY index.html /usr/share/nginx/html/index.html
COPY privacy-policy.html /usr/share/nginx/html/privacy-policy.html
COPY terms.html /usr/share/nginx/html/terms.html
COPY delete-account.html /usr/share/nginx/html/delete-account.html
COPY favicon.svg /usr/share/nginx/html/favicon.svg
COPY favicon.png /usr/share/nginx/html/favicon.png
COPY gasmobil-mark.svg /usr/share/nginx/html/gasmobil-mark.svg
COPY gasmobil-icon.png /usr/share/nginx/html/gasmobil-icon.png
COPY gasmobil-login-bg.jpg /usr/share/nginx/html/gasmobil-login-bg.jpg
COPY gasmobil-cylinder-exact.png /usr/share/nginx/html/gasmobil-cylinder-exact.png
COPY gasmobil-blue-cylinder.svg /usr/share/nginx/html/gasmobil-blue-cylinder.svg
COPY gasmobil-icon.svg /usr/share/nginx/html/gasmobil-icon.svg
COPY gasmobil-mark.png /usr/share/nginx/html/gasmobil-mark.png
COPY robots.txt /usr/share/nginx/html/robots.txt
COPY sitemap.xml /usr/share/nginx/html/sitemap.xml
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
