import { DialogTrigger } from "@radix-ui/react-dialog"
import { Button } from "../../_components/ui/button"
import { Dialog, DialogContent } from "../../_components/ui/dialog"
import FeriasForm from "../../_components/FeriasForm"

const FeriasPage = () => {
  return (
    <div>
      <div>
        <h3>Férias</h3>
      </div>
      <div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Cadastrar</Button>
          </DialogTrigger>
          <DialogContent>
            <FeriasForm />
          </DialogContent>
        </Dialog>
      </div>
      <div>
        <p>?????</p>
      </div>
    </div>
  )
}

export default FeriasPage
