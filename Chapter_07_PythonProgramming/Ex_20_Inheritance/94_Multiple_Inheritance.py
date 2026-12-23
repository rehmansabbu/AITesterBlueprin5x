
class APIBase :

    def apiTesting(self):
        print("Api Test !!")

class DataBase:
    def dataBaseConn(self):
        print("DataBase Connection")

class Test(APIBase , DataBase):
    def run(self):
        print("Run the API & DB")
        self.apiTesting()
        self.dataBaseConn()

run_Test = Test()
run_Test.run()

