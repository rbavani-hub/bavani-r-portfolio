
FROM nginx:alpine

# Remove the default Nginx website
RUN rm -rf /usr/share/nginx/html/*

# Copy portfolio files into Nginx
COPY . /usr/share/nginx/html/

# Expose website port
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
