class Browser:

    def make_http_request(self, url):
        print("1")
        print("Hi, Lets make the HTTP request without auth", url)

    def make_http_request(self, url, auth=None):
        print("2")
        print("Hi, Lets make the HTTP request with auth", url, auth)

    def make_http_request(self,appName, url, auth=None):
        print("3")
        print("Hi, Lets make the HTTP request with auth", url, auth)


t = Browser()
t.make_http_request("evv app","google.com","admin")